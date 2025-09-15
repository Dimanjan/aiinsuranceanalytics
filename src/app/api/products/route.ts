import { NextRequest, NextResponse } from 'next/server';
import { productStorage } from '@/lib/services/storage';
import { auditStorage } from '@/lib/services/storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    
    const products = type 
      ? await productStorage.searchByType(type)
      : await productStorage.getAll();

    await auditStorage.log('products_listed', { type, count: products.length });

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = [
      'productId', 'insurerName', 'productName', 'productType',
      'premiumAnnual', 'sumAssured', 'deductible'
    ];
    
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const product = await productStorage.create({
      ...body,
      currency: body.currency || 'NPR',
      coveredItems: body.coveredItems || [],
      exclusions: body.exclusions || [],
      waitingPeriods: body.waitingPeriods || [],
      eligibilityRules: body.eligibilityRules || '',
      riders: body.riders || [],
      tcChunks: body.tcChunks || [],
      lastUpdated: new Date(),
      sourceDocumentHash: body.sourceDocumentHash || '',
      isActive: body.isActive !== false
    });

    await auditStorage.log('product_created', { 
      productId: product.id,
      insurerName: product.insurerName,
      productName: product.productName
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
