import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { Mic, MicOff, Download, Save, Trash2, Eye, Plus } from 'lucide-react';
import MindMapCanvas from './MindMapCanvas';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MindMapMuse = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [title, setTitle] = useState('');
  const recognitionRef = useRef(null);
  const mapCanvasRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcriptPiece + ' ';
          } else {
            interim += transcriptPiece;
          }
        }

        if (final) {
          setTranscript((prev) => prev + final);
        }
        setInterimTranscript(interim);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          toast.error('No speech detected. Please try again.');
        } else {
          toast.error(`Speech recognition error: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        if (isRecording) {
          recognitionRef.current.start();
        }
      };
    } else {
      toast.error('Speech recognition not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setInterimTranscript('');
      
      // Analyze transcript when stopping
      if (transcript.trim()) {
        analyzeTranscript();
      }
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
      toast.success('Recording started. Start speaking...');
    }
  };

  const analyzeTranscript = async () => {
    if (!transcript.trim()) {
      toast.error('No transcript to analyze.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await axios.post(`${API}/analyze-text`, {
        text: transcript
      });

      setNodes(response.data.nodes);
      setEdges(response.data.edges);
      toast.success('Mind map generated successfully!');
    } catch (error) {
      console.error('Error analyzing text:', error);
      toast.error('Failed to generate mind map. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearAll = () => {
    setTranscript('');
    setInterimTranscript('');
    setNodes([]);
    setEdges([]);
    setTitle('');
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
    toast.success('Cleared all data.');
  };

  const saveMindMap = async () => {
    if (!nodes.length) {
      toast.error('No mind map to save.');
      return;
    }

    const mapTitle = title.trim() || 'Untitled Mind Map';

    try {
      await axios.post(`${API}/mindmaps`, {
        title: mapTitle,
        transcript: transcript,
        nodes: nodes,
        edges: edges
      });

      toast.success('Mind map saved successfully!');
    } catch (error) {
      console.error('Error saving mind map:', error);
      toast.error('Failed to save mind map.');
    }
  };

  const exportAsPNG = async () => {
    if (!mapCanvasRef.current) {
      toast.error('No mind map to export.');
      return;
    }

    try {
      const dataUrl = await htmlToImage.toPng(mapCanvasRef.current, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.download = `${title || 'mindmap'}.png`;
      link.href = dataUrl;
      link.click();

      toast.success('Exported as PNG!');
    } catch (error) {
      console.error('Error exporting PNG:', error);
      toast.error('Failed to export PNG.');
    }
  };

  const exportAsPDF = async () => {
    if (!mapCanvasRef.current) {
      toast.error('No mind map to export.');
      return;
    }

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
      pdf.save(`${title || 'mindmap'}.pdf`);

      toast.success('Exported as PDF!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Failed to export PDF.');
    }
  };

  const exportAsSVG = async () => {
    if (!mapCanvasRef.current) {
      toast.error('No mind map to export.');
      return;
    }

    try {
      const dataUrl = await htmlToImage.toSvg(mapCanvasRef.current, {
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.download = `${title || 'mindmap'}.svg`;
      link.href = dataUrl;
      link.click();

      toast.success('Exported as SVG!');
    } catch (error) {
      console.error('Error exporting SVG:', error);
      toast.error('Failed to export SVG.');
    }
  };

  return (
    <div className="min-h-screen p-6" data-testid="mindmap-muse-page">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-5xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              MindMap Muse
            </h1>
            <p className="text-lg text-gray-600">Transform your thoughts into visual clarity</p>
          </div>
          <Button
            data-testid="view-saved-maps-btn"
            onClick={() => navigate('/saved')}
            variant="outline"
            className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-green-500 text-green-700 hover:bg-green-50"
          >
            <Eye size={20} />
            View Saved Maps
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Controls & Transcript */}
        <div className="lg:col-span-1 space-y-6">
          {/* Recording Controls */}
          <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Voice Input</h2>
            
            {/* Recording Button */}
            <Button
              data-testid="toggle-recording-btn"
              onClick={toggleRecording}
              className={`w-full py-8 rounded-2xl text-lg font-medium mb-4 transition-all ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-200'
                  : 'bg-gradient-to-r from-green-400 to-teal-500 hover:from-green-500 hover:to-teal-600 text-white shadow-lg shadow-green-200'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="mr-2" size={24} />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="mr-2" size={24} />
                  Start Recording
                </>
              )}
            </Button>

            {/* Recording Indicator */}
            {isRecording && (
              <div className="flex items-center justify-center gap-3 mb-4 p-3 bg-red-50 rounded-lg" data-testid="recording-indicator">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-red-600 font-medium">Recording in progress...</span>
              </div>
            )}

            {/* Helpful Info */}
            <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700">
                💡 <strong>Tip:</strong> Allow microphone access when prompted, or type directly in the transcript box below!
              </p>
            </div>

            {/* Analyze Button */}
            <Button
              data-testid="analyze-btn"
              onClick={analyzeTranscript}
              disabled={!transcript.trim() || isAnalyzing}
              className="w-full py-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed mb-4"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Plus className="mr-2" size={20} />
                  Generate Mind Map
                </>
              )}
            </Button>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                data-testid="save-mindmap-btn"
                onClick={saveMindMap}
                disabled={!nodes.length}
                variant="outline"
                className="py-3 rounded-xl border-2 border-green-500 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="mr-2" size={18} />
                Save
              </Button>
              <Button
                data-testid="clear-all-btn"
                onClick={clearAll}
                variant="outline"
                className="py-3 rounded-xl border-2 border-gray-400 text-gray-700 hover:bg-gray-50"
              >
                <Trash2 className="mr-2" size={18} />
                Clear
              </Button>
            </div>
          </Card>

          {/* Title Input */}
          <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">Mind Map Title</label>
            <input
              data-testid="mindmap-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter a title for your mind map..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-400 focus:outline-none"
            />
          </Card>

          {/* Transcript Display */}
          <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Transcript</h2>
            <textarea
              data-testid="transcript-input"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Your speech will appear here... or type directly to create a mind map!"
              className="w-full min-h-[200px] max-h-[400px] p-4 bg-gray-50 rounded-xl text-gray-700 leading-relaxed border-2 border-gray-200 focus:border-green-400 focus:outline-none resize-y"
            />
            {interimTranscript && (
              <p className="mt-2 text-sm text-gray-400 italic">Listening: {interimTranscript}</p>
            )}
          </Card>

          {/* Export Options */}
          {nodes.length > 0 && (
            <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
                <Download size={20} />
                Export Options
              </h2>
              <div className="space-y-3">
                <Button
                  data-testid="export-png-btn"
                  onClick={exportAsPNG}
                  className="w-full py-3 rounded-xl bg-purple-500 hover:bg-purple-600 text-white"
                >
                  Export as PNG
                </Button>
                <Button
                  data-testid="export-pdf-btn"
                  onClick={exportAsPDF}
                  className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
                >
                  Export as PDF
                </Button>
                <Button
                  data-testid="export-svg-btn"
                  onClick={exportAsSVG}
                  className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white"
                >
                  Export as SVG
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Right Panel - Mind Map Visualization */}
        <div className="lg:col-span-2">
          <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0 min-h-[800px]">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">Mind Map Visualization</h2>
            <div ref={mapCanvasRef} className="w-full h-[750px]" data-testid="mindmap-canvas">
              {nodes.length > 0 ? (
                <MindMapCanvas nodes={nodes} edges={edges} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-center">
                    <Mic size={64} className="mx-auto mb-4 opacity-30" />
                    <p className="text-xl">Start recording to generate your mind map</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MindMapMuse;