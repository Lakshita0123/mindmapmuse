import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const MindMapCanvas = ({ nodes, edges }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!nodes || nodes.length === 0) return;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    // Set up dimensions
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create container group for zoom/pan
    const container = svg.append('g');

    // Define color scale by level
    const colorScale = d3.scaleOrdinal()
      .domain([0, 1, 2, 3])
      .range(['#4CAF50', '#2196F3', '#FF9800', '#9C27B0']);

    // Create simulation data
    const simulationNodes = nodes.map(node => ({
      ...node,
      x: width / 2,
      y: height / 2
    }));

    const simulationLinks = edges.map(edge => ({
      source: edge.source,
      target: edge.target
    }));

    // Create force simulation with much better spacing
    const simulation = d3.forceSimulation(simulationNodes)
      .force('link', d3.forceLink(simulationLinks)
        .id(d => d.id)
        .distance(d => {
          const sourceNode = simulationNodes.find(n => n.id === d.source.id || n.id === d.source);
          return sourceNode && sourceNode.level === 0 ? 250 : 180;
        })
      )
      .force('charge', d3.forceManyBody().strength(-800))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(d => {
        // Much larger collision radius based on text length
        const textLength = d.label.length;
        return textLength > 15 ? 100 : textLength > 10 ? 85 : 75;
      }));

    // Draw links
    const link = container.append('g')
      .selectAll('line')
      .data(simulationLinks)
      .join('line')
      .attr('stroke', '#CBD5E0')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.6);

    // Draw nodes
    const nodeGroup = container.append('g')
      .selectAll('g')
      .data(simulationNodes)
      .join('g')
      .call(d3.drag()
        .on('start', dragStarted)
        .on('drag', dragged)
        .on('end', dragEnded)
      );

    // Add circles
    nodeGroup.append('circle')
      .attr('r', d => d.level === 0 ? 35 : d.level === 1 ? 28 : 22)
      .attr('fill', d => colorScale(d.level))
      .attr('stroke', '#fff')
      .attr('stroke-width', 3)
      .attr('filter', 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))');

    // Add background rectangles for labels
    nodeGroup.each(function(d) {
      const group = d3.select(this);
      const words = d.label.split(/\s+/);
      const maxWidth = d.level === 0 ? 160 : d.level === 1 ? 140 : 120;
      
      // Create temporary text to measure
      const tempText = group.append('text')
        .attr('font-size', d.level === 0 ? '14px' : d.level === 1 ? '12px' : '11px')
        .attr('font-weight', d.level === 0 ? 'bold' : d.level === 1 ? '600' : 'normal')
        .style('visibility', 'hidden');
      
      let lines = [];
      let currentLine = [];
      
      words.forEach(word => {
        currentLine.push(word);
        tempText.text(currentLine.join(' '));
        if (tempText.node().getComputedTextLength() > maxWidth && currentLine.length > 1) {
          currentLine.pop();
          lines.push(currentLine.join(' '));
          currentLine = [word];
        }
      });
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' '));
      }
      tempText.remove();
      
      // Calculate dimensions
      const lineHeight = 16;
      const padding = 8;
      const rectHeight = (lines.length * lineHeight) + (padding * 2);
      const rectWidth = maxWidth + (padding * 2);
      const yOffset = d.level === 0 ? -55 : d.level === 1 ? -50 : -48;
      
      // Add background rectangle
      group.append('rect')
        .attr('x', -rectWidth / 2)
        .attr('y', yOffset - padding)
        .attr('width', rectWidth)
        .attr('height', rectHeight)
        .attr('fill', 'white')
        .attr('stroke', colorScale(d.level))
        .attr('stroke-width', 2)
        .attr('rx', 6)
        .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))');
      
      // Add text lines
      lines.forEach((line, i) => {
        group.append('text')
          .attr('text-anchor', 'middle')
          .attr('y', yOffset + (i * lineHeight) + 4)
          .attr('font-size', d.level === 0 ? '14px' : d.level === 1 ? '12px' : '11px')
          .attr('font-weight', d.level === 0 ? 'bold' : d.level === 1 ? '600' : 'normal')
          .attr('fill', '#2C3E50')
          .text(line);
      });
    });

    // Add level badges inside circles
    nodeGroup.filter(d => d.level > 0).append('text')
      .text(d => `L${d.level}`)
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .attr('fill', '#fff');

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      nodeGroup.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragStarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragEnded(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        container.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [nodes, edges]);

  return (
    <svg
      ref={svgRef}
      className="w-full h-full"
      style={{ background: 'linear-gradient(to bottom right, #f8fafc, #e2e8f0)' }}
    />
  );
};

export default MindMapCanvas;