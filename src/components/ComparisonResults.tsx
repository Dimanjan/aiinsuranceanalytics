'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ComparisonResult } from '@/lib/types';

interface ComparisonResultsProps {
  comparison: ComparisonResult;
}

export default function ComparisonResults({ comparison }: ComparisonResultsProps) {
  const [showDetails, setShowDetails] = useState(false);

  const formatCurrency = (amount: number, currency: string = 'NPR') => {
    return new Intl.NumberFormat('en-NP', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Top Recommendation */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-green-800">
                🏆 Top Recommendation
              </CardTitle>
              <CardDescription className="text-green-700">
                Confidence: {Math.round(comparison.confidenceScore)}%
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-800">
                {Math.round(comparison.topRecommendation.score)}/100
              </div>
              <div className="text-sm text-green-600">Score</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-700">{comparison.topRecommendation.explanation}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-green-800 mb-2">Why We Recommend This:</h4>
                <ul className="space-y-1">
                  {comparison.topRecommendation.pros.map((pro, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-600 mr-2">✓</span>
                      <span className="text-sm text-gray-700">{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-red-800 mb-2">Risks to Consider:</h4>
                <ul className="space-y-1">
                  {comparison.topRecommendation.risks.map((risk, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-red-600 mr-2">⚠</span>
                      <span className="text-sm text-gray-700">{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Button
              onClick={() => setShowDetails(!showDetails)}
              variant="outline"
              className="w-full"
            >
              {showDetails ? 'Hide' : 'Show'} Detailed Analysis
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis */}
      {showDetails && (
        <Card>
          <CardHeader>
            <CardTitle>Detailed Analysis</CardTitle>
            <CardDescription>
              AI-powered analysis with T&C citations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Overall Explanation:</h4>
                <p className="text-gray-700">{comparison.explanation}</p>
              </div>

              {comparison.tcCitations.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Key T&C Clauses Referenced:</h4>
                  <div className="space-y-2">
                    {comparison.tcCitations.map((citation, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">
                          {citation.source} - Page {citation.page}
                        </div>
                        <div className="text-sm text-gray-800">
                          "{citation.text}"
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alternative Options */}
      {comparison.alternatives.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Alternative Options</CardTitle>
            <CardDescription>
              Other products you might consider
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {comparison.alternatives.map((alternative, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Option {index + 2}</h4>
                    <div className="text-sm text-gray-600">
                      Confidence: {Math.round(alternative.confidenceScore)}%
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{alternative.explanation}</p>
                  
                  {alternative.pros.length > 0 && (
                    <div className="mb-2">
                      <h5 className="text-sm font-medium text-green-800 mb-1">Pros:</h5>
                      <ul className="text-sm text-gray-700">
                        {alternative.pros.map((pro, proIndex) => (
                          <li key={proIndex} className="flex items-start">
                            <span className="text-green-600 mr-2">•</span>
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {alternative.cons.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-red-800 mb-1">Cons:</h5>
                      <ul className="text-sm text-gray-700">
                        {alternative.cons.map((con, conIndex) => (
                          <li key={conIndex} className="flex items-start">
                            <span className="text-red-600 mr-2">•</span>
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Disclaimer */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="pt-6">
          <div className="flex items-start">
            <span className="text-yellow-600 mr-2">⚠️</span>
            <div className="text-sm text-yellow-800">
              <strong>Disclaimer:</strong> This is informational and not legal/financial advice. 
              Please consult a licensed insurance agent before making any decisions. 
              The AI recommendations are based on the information provided and may not cover all aspects of your specific situation.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button className="flex-1">
          Download Comparison PDF
        </Button>
        <Button variant="outline" className="flex-1">
          Contact Insurance Agent
        </Button>
      </div>
    </div>
  );
}
