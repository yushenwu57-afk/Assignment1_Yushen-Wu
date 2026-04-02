import { useEffect, useMemo, useRef, useState } from 'react';

export default function Summary({ expenses }) {
  const categoryCanvasRef = useRef(null);
  const monthlyCanvasRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categoryData = useMemo(() => {
    const totals = expenses.reduce((acc, item) => {
      const key = item.category || 'Other';
      acc[key] = (acc[key] || 0) + Number(item.amount || 0);
      return acc;
    }, {});

    const palette = ['#a0d0ff', '#b3ffc6', '#ffc26d', '#e5b0ff', '#ff9c9c', '#9ce5ff'];
    const keys = Object.keys(totals);

    if (keys.length === 0) {
      return [{ label: 'No Data', value: 1, color: '#e5e5e5' }];
    }

    return keys.map((label, index) => ({
      label,
      value: totals[label],
      color: palette[index % palette.length],
    }));
  }, [expenses]);

  const monthlyData = useMemo(() => {
    const totals = expenses.reduce((acc, item) => {
      const date = new Date(item.date);
      if (Number.isNaN(date.getTime())) return acc;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[key] = (acc[key] || 0) + Number(item.amount || 0);
      return acc;
    }, {});

    const keys = Object.keys(totals).sort();
    if (keys.length === 0) {
      return { labels: ['No Data'], values: [0], color: '#0071e3' };
    }

    return {
      labels: keys,
      values: keys.map((key) => totals[key]),
      color: '#0071e3',
    };
  }, [expenses]);

  useEffect(() => {
    const canvas = categoryCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const total = categoryData.reduce((sum, item) => sum + item.value, 0) || 1;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 10;

    let startAngle = -0.5 * Math.PI;
    categoryData.forEach(({ value, color, label }) => {
      const sliceAngle = (value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      startAngle += sliceAngle;
    });
  }, [categoryData]);

  useEffect(() => {
    if (!selectedCategory) return;
    const stillExists = categoryData.some((item) => item.label === selectedCategory.label);
    if (!stillExists || selectedCategory.label === 'No Data') {
      setSelectedCategory(null);
    }
  }, [categoryData, selectedCategory]);

  useEffect(() => {
    const canvas = categoryCanvasRef.current;
    if (!canvas) return;

    const handleClick = (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const radius = Math.min(canvas.width, canvas.height) / 2 - 10;

      if (distance > radius) return;

      const total = categoryData.reduce((sum, item) => sum + item.value, 0) || 1;
      let angle = Math.atan2(dy, dx);
      let normalizedAngle = angle + Math.PI / 2;
      if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;
      if (normalizedAngle >= Math.PI * 2) normalizedAngle -= Math.PI * 2;

      let startAngle = 0;
      for (let i = 0; i < categoryData.length; i += 1) {
        const sliceAngle = (categoryData[i].value / total) * Math.PI * 2;
        const endAngle = startAngle + sliceAngle;
        if (normalizedAngle >= startAngle && normalizedAngle <= endAngle) {
          setSelectedCategory(categoryData[i]);
          return;
        }
        startAngle = endAngle;
      }
    };

    canvas.addEventListener('click', handleClick);
    return () => {
      canvas.removeEventListener('click', handleClick);
    };
  }, [categoryData]);

  useEffect(() => {
    const canvas = monthlyCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = 30;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    const values = monthlyData.values;
    const maxValue = Math.max(...values, 1);
    const minValue = Math.min(...values, 0);
    const range = maxValue - minValue || 1;
    const xStep = values.length > 1 ? chartWidth / (values.length - 1) : 0;

    const getX = (index) => padding + index * xStep;
    const getY = (value) => padding + chartHeight - ((value - minValue) / range) * chartHeight;

    ctx.strokeStyle = '#ccd6dd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + chartHeight);
    ctx.lineTo(padding + chartWidth, padding + chartHeight);
    ctx.stroke();

    ctx.strokeStyle = monthlyData.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    values.forEach((value, index) => {
      const x = getX(index);
      const y = getY(value);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = monthlyData.color;
    values.forEach((value, index) => {
      ctx.beginPath();
      ctx.arc(getX(index), getY(value), 4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#1d1d1f';
    ctx.font = '12px system-ui, sans-serif';
    monthlyData.labels.forEach((label, index) => {
      ctx.fillText(label, getX(index) - 18, padding + chartHeight + 16);
    });
  }, [monthlyData]);

  return (
    <>
      <div className="expense-by-category">
        <h2>Category</h2>
        <canvas ref={categoryCanvasRef} width={360} height={220} role="img" />
        <div className="category-breakdown" aria-label="Category totals">
          {selectedCategory ? (
            <div className="category-row">
              <span
                className="category-swatch"
                style={{ backgroundColor: selectedCategory.color }}
              />
              <span className="category-label">{selectedCategory.label}</span>
              <span className="category-value">
                {selectedCategory.label === 'No Data' ? '-' : selectedCategory.value.toFixed(2)}
              </span>
            </div>
          ) : (
            <div className="category-row">
              <span className="category-label">Click a slice to see the amount</span>
            </div>
          )}
        </div>
      </div>

      <div className="monthly-trends">
        <h2>Monthly trends</h2>
        <canvas ref={monthlyCanvasRef} width={360} height={220} role="img" />
      </div>
    </>
  );
}
