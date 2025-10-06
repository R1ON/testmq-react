import { useEffect, useRef } from 'react';

type SimpleLineChartProps = {
  values: number[];
  height?: number;
};

export const SimpleLineChart = ({
  values,
  height = 300,
}: SimpleLineChartProps) => {
  const ref = useRef<HTMLCanvasElement>(null);

  const setCanvasSize = (width: number, canvas: HTMLCanvasElement) => {
    canvas.width = width;
    canvas.style.width = '100%';
    canvas.style.height = `${height}px`;
    canvas.height = height;
  }

  const getMinMax = () => {
    // Можно и так, но тогда 2 раза бегаем по одному и тому же массиву
    // const minY = Math.min(...values);
    // const maxY = Math.max(...values);
    // TODO: повторяется
    let minY = Infinity, maxY = -Infinity;
    for (const v of values) {
      if (v < minY) minY = v;
      if (v > maxY) maxY = v;
    }

    return { minY, maxY };
  };

  useEffect(() => {
    const draw = () => {
      const canvas = ref.current;

      if (!canvas || !canvas.parentElement) return;

      const parentWidth = canvas.parentElement.offsetWidth;

      setCanvasSize(parentWidth, canvas);

      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      ctx.clearRect(0, 0, parentWidth, height);

      if (values.length === 0) return;

      const { minY, maxY } = getMinMax();

      const step = parentWidth / (values.length - 1);
      const x = (i: number) => i * step;

      const rangeY = maxY - minY || 1;
      const y = (v: number) => {
        return (maxY - v) / rangeY * height;
      }

      ctx.beginPath();
      ctx.moveTo(x(0), y(values[0]));

      for (let i = 1; i < values.length; i++) {
        ctx.lineTo(x(i), y(values[i]));
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = 'blue';
      ctx.stroke();
    }

    draw();

    // TODO: все мы понимаем, что тут можно было бы накинуть debounce
    window.addEventListener('resize', draw);

    return () => window.removeEventListener('resize', draw);
  }, [values, height]);

  return (
    <div style={{ display: 'flex', width: '100%' }}>
      <canvas ref={ref} />
    </div>
  );
}
