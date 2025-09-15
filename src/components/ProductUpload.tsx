'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProductUpload() {
  const [formData, setFormData] = useState({
    productId: '',
    insurerName: '',
    productName: '',
    productType: 'health',
    premiumAnnual: '',
    premiumMonthly: '',
    sumAssured: '',
    deductible: '',
    currency: 'NPR',
    eligibilityRules: '',
    exclusions: [] as string[],
    riders: [] as { name: string; price: number }[]
  });

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [newExclusion, setNewExclusion] = useState('');
  const [newRider, setNewRider] = useState({ name: '', price: '' });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addExclusion = () => {
    if (newExclusion.trim()) {
      setFormData(prev => ({
        ...prev,
        exclusions: [...prev.exclusions, newExclusion.trim()]
      }));
      setNewExclusion('');
    }
  };

  const removeExclusion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index)
    }));
  };

  const addRider = () => {
    if (newRider.name.trim() && newRider.price) {
      setFormData(prev => ({
        ...prev,
        riders: [...prev.riders, { name: newRider.name, price: parseFloat(newRider.price) }]
      }));
      setNewRider({ name: '', price: '' });
    }
  };

  const removeRider = (index: number) => {
    setFormData(prev => ({
      ...prev,
      riders: prev.riders.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('productData', JSON.stringify(formData));
      
      if (file) {
        formDataToSend.append('file', file);
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataToSend
      });

      if (response.ok) {
        const result = await response.json();
        setMessage(`Product uploaded successfully! ${result.chunksExtracted} T&C chunks extracted.`);
        setFormData({
          productId: '',
          insurerName: '',
          productName: '',
          productType: 'health',
          premiumAnnual: '',
          premiumMonthly: '',
          sumAssured: '',
          deductible: '',
          currency: 'NPR',
          eligibilityRules: '',
          exclusions: [],
          riders: []
        });
        setFile(null);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error uploading product:', error);
      setMessage('Failed to upload product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product ID *
            </label>
            <input
              type="text"
              required
              value={formData.productId}
              onChange={(e) => handleInputChange('productId', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="e.g., HLT-ABC-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Insurer Name *
            </label>
            <input
              type="text"
              required
              value={formData.insurerName}
              onChange={(e) => handleInputChange('insurerName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="e.g., ABC Insurance"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={formData.productName}
              onChange={(e) => handleInputChange('productName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="e.g., Family Health Plus"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Type *
            </label>
            <select
              required
              value={formData.productType}
              onChange={(e) => handleInputChange('productType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            >
              <option value="health">Health Insurance</option>
              <option value="motor">Motor Insurance</option>
              <option value="life">Life Insurance</option>
              <option value="travel">Travel Insurance</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Annual Premium (NPR) *
            </label>
            <input
              type="number"
              required
              value={formData.premiumAnnual}
              onChange={(e) => handleInputChange('premiumAnnual', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              min="0"
              step="100"
              placeholder="Enter annual premium"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monthly Premium (NPR)
            </label>
            <input
              type="number"
              value={formData.premiumMonthly}
              onChange={(e) => handleInputChange('premiumMonthly', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              min="0"
              step="10"
              placeholder="Enter monthly premium"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sum Assured (NPR) *
            </label>
            <input
              type="number"
              required
              value={formData.sumAssured}
              onChange={(e) => handleInputChange('sumAssured', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              min="0"
              step="1000"
              placeholder="Enter sum assured"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deductible (NPR) *
            </label>
            <input
              type="number"
              required
              value={formData.deductible}
              onChange={(e) => handleInputChange('deductible', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              min="0"
              step="100"
              placeholder="Enter deductible"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Eligibility Rules
            </label>
            <input
              type="text"
              value={formData.eligibilityRules}
              onChange={(e) => handleInputChange('eligibilityRules', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="e.g., age 18-65, no pre-existing conditions"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Exclusions
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newExclusion}
              onChange={(e) => setNewExclusion(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="e.g., Pre-existing conditions in first 2 years"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addExclusion())}
            />
            <Button type="button" onClick={addExclusion} variant="outline">
              Add
            </Button>
          </div>
          <div className="space-y-1">
            {formData.exclusions.map((exclusion, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-900">{exclusion}</span>
                <button
                  type="button"
                  onClick={() => removeExclusion(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Riders/Add-ons
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newRider.name}
              onChange={(e) => setNewRider(prev => ({ ...prev, name: e.target.value }))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="Rider name"
            />
            <input
              type="number"
              value={newRider.price}
              onChange={(e) => setNewRider(prev => ({ ...prev, price: e.target.value }))}
              className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="Price"
              min="0"
              step="10"
            />
            <Button type="button" onClick={addRider} variant="outline">
              Add
            </Button>
          </div>
          <div className="space-y-1">
            {formData.riders.map((rider, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-900">{rider.name} - {rider.price} NPR</span>
                <button
                  type="button"
                  onClick={() => removeRider(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Terms & Conditions PDF (Optional)
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          />
          <p className="text-sm text-gray-500 mt-1">
            Upload PDF to extract T&C clauses for AI analysis
          </p>
        </div>

        {message && (
          <div className={`p-4 rounded-md ${
            message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
          }`}>
            {message}
          </div>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Uploading Product...' : 'Upload Product'}
        </Button>
      </form>
    </div>
  );
}
