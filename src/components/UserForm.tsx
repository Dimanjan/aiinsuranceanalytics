'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from '@/lib/types';

interface UserFormProps {
  onSubmit: (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => void;
  loading: boolean;
}

export default function UserForm({ onSubmit, loading }: UserFormProps) {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    location: '',
    healthConditions: [] as string[],
    budget: '',
    intendedUse: 'self' as 'self' | 'family',
    riskTolerance: 'medium' as 'low' | 'medium' | 'high',
    dependents: 0,
    income: '',
    preferences: {
      lowPremium: false,
      comprehensive: true,
      networkHospitals: true,
      cashless: true
    }
  });

  const [newHealthCondition, setNewHealthCondition] = useState('');

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePreferenceChange = (field: string, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [field]: value
      }
    }));
  };

  const addHealthCondition = () => {
    if (newHealthCondition.trim()) {
      setFormData(prev => ({
        ...prev,
        healthConditions: [...prev.healthConditions, newHealthCondition.trim()]
      }));
      setNewHealthCondition('');
    }
  };

  const removeHealthCondition = (index: number) => {
    setFormData(prev => ({
      ...prev,
      healthConditions: prev.healthConditions.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const userData = {
      ...formData,
      age: parseInt(formData.age),
      budget: parseFloat(formData.budget),
      income: formData.income ? parseFloat(formData.income) : undefined,
      currency: 'NPR'
    };

    onSubmit(userData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Age *
          </label>
          <input
            type="number"
            required
            value={formData.age}
            onChange={(e) => handleInputChange('age', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            min="18"
            max="100"
            placeholder="Enter your age"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gender
          </label>
          <select
            value={formData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location *
          </label>
          <input
            type="text"
            required
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            placeholder="e.g., Kathmandu, Nepal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Annual Budget (NPR) *
          </label>
          <input
            type="number"
            required
            value={formData.budget}
            onChange={(e) => handleInputChange('budget', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            min="0"
            step="100"
            placeholder="Enter your budget"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Intended Use *
          </label>
          <select
            required
            value={formData.intendedUse}
            onChange={(e) => handleInputChange('intendedUse', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          >
            <option value="self">Self</option>
            <option value="family">Family</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Risk Tolerance *
          </label>
          <select
            required
            value={formData.riskTolerance}
            onChange={(e) => handleInputChange('riskTolerance', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          >
            <option value="low">Low (Conservative)</option>
            <option value="medium">Medium (Balanced)</option>
            <option value="high">High (Aggressive)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Dependents
          </label>
          <input
            type="number"
            value={formData.dependents}
            onChange={(e) => handleInputChange('dependents', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            min="0"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Annual Income (NPR)
          </label>
          <input
            type="number"
            value={formData.income}
            onChange={(e) => handleInputChange('income', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            min="0"
            step="1000"
            placeholder="Enter your income"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Health Conditions
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={newHealthCondition}
            onChange={(e) => setNewHealthCondition(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            placeholder="e.g., Diabetes, Hypertension"
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHealthCondition())}
          />
          <Button type="button" onClick={addHealthCondition} variant="outline">
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.healthConditions.map((condition, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
            >
              {condition}
              <button
                type="button"
                onClick={() => removeHealthCondition(index)}
                className="ml-2 text-blue-600 hover:text-blue-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Preferences
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.preferences.lowPremium}
              onChange={(e) => handlePreferenceChange('lowPremium', e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Low Premium Priority</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.preferences.comprehensive}
              onChange={(e) => handlePreferenceChange('comprehensive', e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Comprehensive Coverage</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.preferences.networkHospitals}
              onChange={(e) => handlePreferenceChange('networkHospitals', e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Network Hospitals</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.preferences.cashless}
              onChange={(e) => handlePreferenceChange('cashless', e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Cashless Treatment</span>
          </label>
        </div>
      </div>

      {/* Enhanced Submit Button */}
      <div className="pt-4">
        <Button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
        >
          {loading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Creating Profile...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <span>🚀</span>
              <span>Create Profile & Continue</span>
              <span>→</span>
            </div>
          )}
        </Button>
        <p className="text-center text-sm text-gray-500 mt-2">
          Get your personalized insurance recommendations in seconds
        </p>
      </div>
    </form>
  );
}
