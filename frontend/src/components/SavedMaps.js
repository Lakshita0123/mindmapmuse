import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Trash2, Download, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MindMapCanvas from './MindMapCanvas';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SavedMaps = () => {
  const [mindmaps, setMindmaps] = useState([]);
  const [selectedMap, setSelectedMap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const mapCanvasRef = useRef(null);

  useEffect(() => {
    fetchMindMaps();
  }, []);

  const fetchMindMaps = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API}/mindmaps`);
      setMindmaps(response.data);
    } catch (error) {
      console.error('Error fetching mind maps:', error);
      toast.error('Failed to load saved mind maps.');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMindMap = async (id) => {
    try {
      await axios.delete(`${API}/mindmaps/${id}`);
      setMindmaps(mindmaps.filter(map => map.id !== id));
      if (selectedMap && selectedMap.id === id) {
        setSelectedMap(null);
      }
      toast.success('Mind map deleted successfully.');
    } catch (error) {
      console.error('Error deleting mind map:', error);
      toast.error('Failed to delete mind map.');
    }
  };

  const exportAsPNG = async () => {
    if (!mapCanvasRef.current) return;

    try {
      const dataUrl = await htmlToImage.toPng(mapCanvasRef.current, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.download = `${selectedMap.title}.png`;
      link.href = dataUrl;
      link.click();

      toast.success('Exported as PNG!');
    } catch (error) {
      console.error('Error exporting PNG:', error);
      toast.error('Failed to export PNG.');
    }
  };

  const exportAsPDF = async () => {
    if (!mapCanvasRef.current) return;

    try {
      const dataUrl = await htmlToImage.toPng(mapCanvasRef.current, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: '#ffffff'
      });

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1200, 800]
      });

      pdf.addImage(dataUrl, 'PNG', 0, 0, 1200, 800);
      pdf.save(`${selectedMap.title}.pdf`);

      toast.success('Exported as PDF!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Failed to export PDF.');
    }
  };

  const exportAsSVG = async () => {
    if (!mapCanvasRef.current) return;

    try {
      const dataUrl = await htmlToImage.toSvg(mapCanvasRef.current, {
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.download = `${selectedMap.title}.svg`;
      link.href = dataUrl;
      link.click();

      toast.success('Exported as SVG!');
    } catch (error) {
      console.error('Error exporting SVG:', error);
      toast.error('Failed to export SVG.');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen p-6" data-testid="saved-maps-page">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-5xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Saved Mind Maps
            </h1>
            <p className="text-lg text-gray-600">Access and manage your saved mind maps</p>
          </div>
          <Button
            data-testid="back-to-home-btn"
            onClick={() => navigate('/')}
            variant="outline"
            className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-green-500 text-green-700 hover:bg-green-50"
          >
            <ArrowLeft size={20} />
            Back to Create
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-64" data-testid="loading-indicator">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-500"></div>
          </div>
        ) : mindmaps.length === 0 ? (
          <div className="text-center py-16" data-testid="no-maps-message">
            <p className="text-xl text-gray-500 mb-4">No saved mind maps yet.</p>
            <Button
              onClick={() => navigate('/')}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-green-400 to-teal-500 text-white"
            >
              Create Your First Mind Map
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - List of Mind Maps */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your Mind Maps ({mindmaps.length})</h2>
              <div className="space-y-3 max-h-[800px] overflow-y-auto" data-testid="mindmap-list">
                {mindmaps.map((map) => (
                  <Card
                    key={map.id}
                    data-testid={`mindmap-item-${map.id}`}
                    onClick={() => setSelectedMap(map)}
                    className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                      selectedMap && selectedMap.id === map.id
                        ? 'bg-green-50 border-2 border-green-400'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-800 text-lg">{map.title}</h3>
                      <Button
                        data-testid={`delete-map-${map.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMindMap(map.id);
                        }}
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar size={14} />
                      <span>{formatDate(map.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{map.transcript}</p>
                  </Card>
                ))}
              </div>
            </div>

            {/* Right Panel - Mind Map Preview */}
            <div className="lg:col-span-2">
              {selectedMap ? (
                <Card className="p-6 bg-white shadow-lg border-0">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-gray-800 mb-2">{selectedMap.title}</h2>
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <Calendar size={14} />
                        {formatDate(selectedMap.created_at)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        data-testid="export-selected-png"
                        onClick={exportAsPNG}
                        variant="outline"
                        size="sm"
                        className="border-purple-500 text-purple-700 hover:bg-purple-50"
                      >
                        <Download size={16} className="mr-1" />
                        PNG
                      </Button>
                      <Button
                        data-testid="export-selected-pdf"
                        onClick={exportAsPDF}
                        variant="outline"
                        size="sm"
                        className="border-orange-500 text-orange-700 hover:bg-orange-50"
                      >
                        <Download size={16} className="mr-1" />
                        PDF
                      </Button>
                      <Button
                        data-testid="export-selected-svg"
                        onClick={exportAsSVG}
                        variant="outline"
                        size="sm"
                        className="border-indigo-500 text-indigo-700 hover:bg-indigo-50"
                      >
                        <Download size={16} className="mr-1" />
                        SVG
                      </Button>
                    </div>
                  </div>

                  <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Original Transcript</h3>
                    <p className="text-sm text-gray-600">{selectedMap.transcript}</p>
                  </div>

                  <div ref={mapCanvasRef} className="w-full h-[600px] border-2 border-gray-200 rounded-xl" data-testid="selected-mindmap-canvas">
                    <MindMapCanvas nodes={selectedMap.nodes} edges={selectedMap.edges} />
                  </div>
                </Card>
              ) : (
                <div className="flex items-center justify-center h-full" data-testid="no-selection-message">
                  <div className="text-center text-gray-400">
                    <p className="text-xl">Select a mind map to view</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedMaps;