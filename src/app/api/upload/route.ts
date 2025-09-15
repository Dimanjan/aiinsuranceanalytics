import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import pdf from 'pdf-parse';
import { productStorage } from '@/lib/services/storage';
import { auditStorage } from '@/lib/services/storage';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const productData = JSON.parse(formData.get('productData') as string);

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'data', 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = join(uploadsDir, fileName);
    
    await writeFile(filePath, buffer);

    // Process PDF
    let tcChunks: any[] = [];
    if (file.type === 'application/pdf') {
      try {
        const pdfData = await pdf(buffer);
        const text = pdfData.text;
        
        // Simple chunking - split by paragraphs and create chunks
        const paragraphs = text.split('\n\n').filter(p => p.trim().length > 50);
        
        tcChunks = paragraphs.map((paragraph, index) => ({
          chunkId: `chunk_${Date.now()}_${index}`,
          text: paragraph.trim(),
          page: Math.floor(index / 3) + 1, // Rough page estimation
          offset: index * 100
        }));
      } catch (pdfError) {
        console.error('PDF parsing error:', pdfError);
        // Continue without T&C chunks
      }
    }

    // Create product with T&C chunks
    const product = await productStorage.create({
      ...productData,
      tcChunks,
      sourceDocumentHash: fileName,
      lastUpdated: new Date(),
      isActive: true
    });

    await auditStorage.log('product_uploaded', { 
      productId: product.id,
      fileName,
      chunkCount: tcChunks.length
    });

    return NextResponse.json({ 
      product,
      message: 'Product uploaded and processed successfully',
      chunksExtracted: tcChunks.length
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload and process file' },
      { status: 500 }
    );
  }
}
