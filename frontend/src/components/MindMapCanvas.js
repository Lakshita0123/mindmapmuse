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

    // Add labels with better text wrapping
    nodeGroup.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.level === 0 ? -50 : d.level === 1 ? -45 : -40)
      .attr('font-size', d => d.level === 0 ? '15px' : d.level === 1 ? '13px' : '11px')
      .attr('font-weight', d => d.level === 0 ? 'bold' : d.level === 1 ? '600' : 'normal')
      .attr('fill', '#2C3E50')
      .each(function(d) {
        const text = d3.select(this);
        const words = d.label.split(/\s+/);
        text.text('');
        
        let line = [];
        let lineNumber = 0;
        const lineHeight = 1.1;
        const dy = parseFloat(text.attr('dy'));
        const maxWidth = d.level === 0 ? 150 : d.level === 1 ? 130 : 110;
        
        words.forEach((word, index) => {
          line.push(word);
          const tspan = text.append('tspan')
            .attr('x', 0)
            .attr('y', 0)
            .attr('dy', `${dy + lineNumber * lineHeight * 14}px`)
            .text(line.join(' '));
          
          const textLength = tspan.node().getComputedTextLength();
          
          if (textLength > maxWidth && line.length > 1) {
            line.pop();
            tspan.text(line.join(' '));
            line = [word];
            lineNumber++;
            text.append('tspan')
              .attr('x', 0)
              .attr('y', 0)
              .attr('dy', `${dy + lineNumber * lineHeight * 14}px`)
              .text(word);
          }
        });
      });

    // Add level badges
    nodeGroup.filter(d => d.level > 0).append('text')
      .text(d => `L${d.level}`)
      .attr('text-anchor', 'middle')
      .attr('dy', 5)
      .attr('font-size', '10px')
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