import React, { useEffect, useRef } from 'react';
import * as am5 from '@amcharts/amcharts5';
import * as am5radar from '@amcharts/amcharts5/radar';
import * as am5xy from '@amcharts/amcharts5/xy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import { Card } from 'antd';

const ClockAm = () => {
  const chartDiv = useRef(null);

  useEffect(() => {
    if (!chartDiv.current) return;
    const root = am5.Root.new(chartDiv.current);
    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(
      am5radar.RadarChart.new(root, { panX: false, panY: false })
    );

    // Main axis (hours)
    const xAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(root, {
        maxDeviation: 0, min: 0, max: 12, strictMinMax: true, maxPrecision: 0,
        renderer: am5radar.AxisRendererCircular.new(root, {
          innerRadius: -10, strokeOpacity: 1, strokeWidth: 8, minGridDistance: 10,
          labels: { minPosition: 0.02, textType: 'adjusted', inside: true, radius: 25 },
        })
      })
    );
    xAxis.get('renderer').labels.template.setAll({ minPosition: 0.02, textType: 'adjusted', inside: true, radius: 25 });
    xAxis.get('renderer').grid.template.set('strokeOpacity', 1);

    // Second axis (minutes/seconds)
    const secondAxisRenderer = am5radar.AxisRendererCircular.new(root, {
      innerRadius: -10, radius: am5.percent(40), strokeOpacity: 0, minGridDistance: 1
    });
    const secondXAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(root, {
        maxDeviation: 0, min: 0, max: 60, strictMinMax: true, maxPrecision: 0,
        renderer: secondAxisRenderer
      })
    );
    secondAxisRenderer.labels.template.setAll({ forceHidden: true });
    secondAxisRenderer.grid.template.setAll({ forceHidden: true });
    secondAxisRenderer.ticks.template.setAll({ strokeOpacity: 1, minPosition: 0.01, visible: true, inside: true, length: 10 });

    // Clock hands
    const hourDataItem = xAxis.makeDataItem({});
    const hourHand = am5radar.ClockHand.new(root, { radius: am5.percent(70), topWidth: 14, bottomWidth: 14, innerRadius: am5.percent(43), pinRadius: 0, layer: 5 });
    hourDataItem.set('bullet', am5xy.AxisBullet.new(root, { sprite: hourHand }));
    xAxis.createAxisRange(hourDataItem);
    hourDataItem.get('grid').set('visible', false);

    const minutesDataItem = xAxis.makeDataItem({});
    const minutesHand = am5radar.ClockHand.new(root, { radius: am5.percent(85), topWidth: 10, bottomWidth: 10, innerRadius: am5.percent(43), pinRadius: 0, layer: 5 });
    minutesDataItem.set('bullet', am5xy.AxisBullet.new(root, { sprite: minutesHand }));
    xAxis.createAxisRange(minutesDataItem);
    minutesDataItem.get('grid').set('visible', false);

    const secondsDataItem = xAxis.makeDataItem({});
    const secondsHand = am5radar.ClockHand.new(root, { radius: am5.percent(40), innerRadius: -10, topWidth: 5, bottomWidth: 5, pinRadius: 0, layer: 5 });
    secondsHand.hand.set('fill', am5.color(0xff0000));
    secondsHand.pin.set('fill', am5.color(0xff0000));
    secondsDataItem.set('bullet', am5xy.AxisBullet.new(root, { sprite: secondsHand }));
    xAxis.createAxisRange(secondsDataItem);
    secondsDataItem.get('grid').set('visible', false);

    // Center label
    const label = chart.radarContainer.children.push(
      am5.Label.new(root, { fontSize: '1.2em', centerX: am5.p50, centerY: am5.p50 })
    );

    function updateHands(duration) {
      const date = new Date();
      let hours = date.getHours();
      if (hours > 12) hours -= 12;
      const minutes = date.getMinutes();
      const seconds = date.getSeconds();
      hourDataItem.set('value', hours + minutes / 60 + seconds / 3600);
      minutesDataItem.set('value', 12 * (minutes + seconds / 60) / 60);
      let current = secondsDataItem.get('value');
      let value = 12 * seconds / 60;
      if (value === 0) value = 11.999;
      if (current > 11.99) current = 0;
      secondsDataItem.animate({ key: 'value', from: current, to: value, duration });
      label.set('text', chart.getDateFormatter().format(date, 'MMM dd'));
    }

    const interval = setInterval(() => updateHands(300), 1000);
    updateHands(0);
    chart.appear(1000, 100);
    document.addEventListener('visibilitychange', () => updateHands(0));

    return () => {
      clearInterval(interval);
      root.dispose();
    };
  }, []);

  return (
    <Card
      className="shadow-sm"
      style={{ borderRadius: 12, background: '#fff', boxShadow: '0 4px 24px 0 rgba(30,41,59,0.12), 0 1.5px 4px 0 rgba(30,41,59,0.10)', padding: 0 }}
      styles={{ body: { padding: 0 } }}
    >
      <div style={{ textAlign: 'center', padding: '8px 0 0px 0' }}>
        <h3 style={{
          margin: 0,
          fontWeight: 700,
          color: '#2563eb',
          fontSize: 28,
          letterSpacing: 1,
          textTransform: 'capitalize',
          lineHeight: 1.2
        }}>
          Đồng Hồ Thời Gian Thực
        </h3>
      </div>
      <div
        ref={chartDiv}
        id="chartdiv"
        style={{
          width: 400,
          height: 358,
          background: '#fff',
          borderRadius: 12,
          padding: 0,
          margin: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      />
    </Card>
  );
};

export default ClockAm; 