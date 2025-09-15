'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import UserForm from '@/components/UserForm';
import ProductUpload from '@/components/ProductUpload';
import ComparisonResults from '@/components/ComparisonResults';
import LoginForm from '@/components/LoginForm';
import UserMenu from '@/components/UserMenu';
import { useAuth } from '@/lib/contexts/AuthContext';
import { User, ComparisonResult } from '@/lib/types';

export default function Home() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const initializeSampleData = async () => {
    setInitializing(true);
    try {
      const response = await fetch('/api/init-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        alert('Sample data loaded successfully! You can now test the comparison feature.');
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error initializing sample data:', error);
      alert('Failed to initialize sample data');
    } finally {
      setInitializing(false);
    }
  };

  const handleUserSubmit = async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    setLoading(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      
      if (response.ok) {
        const { user: createdUser } = await response.json();
        setActiveTab('compare'); // Switch to compare tab after profile creation
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Failed to create user profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async (productType: string = 'health') => {
    if (!user) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/comparisons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productType })
      });
      
      if (response.ok) {
        const { comparison } = await response.json();
        setComparison(comparison);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error generating comparison:', error);
      alert('Failed to generate comparison');
    } finally {
      setLoading(false);
    }
  };

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              AI Insurance Comparison
            </h1>
            <p className="text-xl text-gray-600">
              Get personalized insurance recommendations powered by AI
            </p>
          </div>
          <LoginForm />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with User Menu */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              AI Insurance Comparison
            </h1>
            <p className="text-sm text-gray-600">
              Welcome back, {user?.email}
            </p>
          </div>
          <UserMenu />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Initialize Sample Data Button */}
        <div className="text-center mb-6">
          <Button 
            onClick={initializeSampleData} 
            disabled={initializing}
            variant="outline"
          >
            {initializing ? 'Loading Sample Data...' : 'Load Sample Data (For Testing)'}
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Your Profile</TabsTrigger>
            <TabsTrigger value="upload">Upload Products</TabsTrigger>
            <TabsTrigger value="compare">Compare & Get Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Tell Us About Yourself</CardTitle>
                <CardDescription>
                  Help us understand your needs to provide the best insurance recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UserForm onSubmit={handleUserSubmit} loading={loading} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upload">
            <Card>
              <CardHeader>
                <CardTitle>Upload Insurance Products</CardTitle>
                <CardDescription>
                  Add insurance products with their terms and conditions for comparison
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProductUpload />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="compare">
            <Card>
              <CardHeader>
                <CardTitle>Get Your Recommendations</CardTitle>
                <CardDescription>
                  Ready to compare! Click below to get your personalized recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h3 className="font-semibold text-green-800">Profile Complete!</h3>
                    <p className="text-green-700">
                      Age: {user?.age || 'Not set'} | Location: {user?.location || 'Not set'} | Budget: {user?.budget || 'Not set'} {user?.currency || 'NPR'}
                    </p>
                  </div>
                  
                  <div className="flex gap-4">
                    <Button 
                      onClick={() => handleCompare('health')} 
                      disabled={loading}
                      className="flex-1"
                    >
                      {loading ? 'Analyzing...' : 'Compare Health Insurance'}
                    </Button>
                    <Button 
                      onClick={() => handleCompare('motor')} 
                      disabled={loading}
                      variant="outline"
                      className="flex-1"
                    >
                      {loading ? 'Analyzing...' : 'Compare Motor Insurance'}
                    </Button>
                  </div>

                  {comparison && (
                    <ComparisonResults comparison={comparison} />
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
