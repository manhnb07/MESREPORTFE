import React, { useLayoutEffect, useRef, useMemo } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import * as am5exporting from "@amcharts/amcharts5/plugins/exporting";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);

const rawData = [];

function getDateRangeArray(from, to) {
  const result = [];
  let current = dayjs(from);
  const end = dayjs(to);
  while (current.isSameOrBefore(end, 'day')) {
    result.push(current.format('YYYY-MM-DD'));
    current = current.add(1, 'day');
  }
  return result;
}

function getCustomers(data) {
  return Array.from(new Set(data.map(item => item.CUSTOMER)));
}

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  let c = (1 - Math.abs(2 * l - 1)) * s;
  let x = c * (1 - Math.abs((h / 60) % 2 - 1));
  let m = l - c/2;
  let r = 0, g = 0, b = 0;
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function getColor(idx, total) {
  const hue = (idx * 360 / total) % 360;
  return am5.color(hslToHex(hue, 65, 55));
}

function transformLineData(data, fromDate, toDate, customers) {
  if (!data || !Array.isArray(data) || data.length === 0 || !fromDate || !toDate || !customers || customers.length === 0) return rawData;
  const dateArr = getDateRangeArray(fromDate, toDate);
  const grouped = {};
  data.forEach(item => {
    if (!grouped[item.TRANS_DATE]) grouped[item.TRANS_DATE] = { year: item.TRANS_DATE };
    grouped[item.TRANS_DATE][item.CUSTOMER] = item.QTY;
  });
  const result = dateArr.map(date => {
    const row = { year: date };
    customers.forEach(cus => {
      row[cus] = grouped[date]?.[cus] ?? null;
    });
    return row;
  });
  return result;
}

const ChartCustomerLine = ({ data, fromDate, toDate, customers }) => {
  const chartRef = useRef(null);
  // Ưu tiên dùng mảng customers truyền từ cha, nếu không có thì tự tính
  const customerList = useMemo(() => (customers && customers.length > 0 ? customers : getCustomers(data && data.length > 0 ? data : rawData)), [customers, data]);
  const minDate = fromDate;
  const maxDate = toDate;
  const chartData = useMemo(() => transformLineData(data && data.length > 0 ? data : rawData, minDate, maxDate, customerList), [data, minDate, maxDate, customerList]);

  useLayoutEffect(() => {
    if (!chartRef.current) return;
    const root = am5.Root.new(chartRef.current);
    root.setThemes([am5themes_Animated.new(root)]);
    const chart = root.container.children.push(
      am5xy.XYChart.new(root, {
        panX: true,
        panY: true,
        wheelX: "panX",
        wheelY: "zoomX",
        layout: root.verticalLayout,
        pinchZoomX: true,
        background: am5.Rectangle.new(root, {
          fill: am5.color(0xffffff),
          fillOpacity: 1
        })
      })
    );
    chart.children.unshift(
      am5.Label.new(root, {
        text: "Biểu đồ sản lượng xuất hàng theo ngày (Line Chart)",
        fontSize: 22,
        fontWeight: "600",
        textAlign: "center",
        x: am5.p50,
        centerX: am5.p50,
        paddingTop: -10,
        paddingBottom: 10,
        fill: am5.color(0x1e293b),
        shadowColor: am5.color(0x1e293b),
        shadowBlur: 2,
        shadowOffsetY: 1
      })
    );
    const xRenderer = am5xy.AxisRendererX.new(root, { minorGridEnabled: true });
    xRenderer.grid.template.set("location", 0.5);
    xRenderer.labels.template.setAll({ location: 0.5, multiLocation: 0.5 });
    const xAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(root, {
        categoryField: "year",
        renderer: xRenderer,
        tooltip: am5.Tooltip.new(root, {}),
        snapTooltip: true
      })
    );
    xAxis.data.setAll(chartData);
    const yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        maxPrecision: 0,
        renderer: am5xy.AxisRendererY.new(root, {})
      })
    );
    const cursor = chart.set("cursor", am5xy.XYCursor.new(root, {
      alwaysShow: true,
      xAxis: xAxis,
      positionX: 1
    }));
    cursor.lineY.set("visible", false);
    cursor.lineX.set("focusable", true);
    customerList.forEach((customer, idx) => {
      const color = getColor(idx, customerList.length);
      const series = chart.series.push(
        am5xy.LineSeries.new(root, {
          name: customer,
          xAxis: xAxis,
          yAxis: yAxis,
          valueYField: customer,
          categoryXField: "year",
          stroke: color,
          fill: color,
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: "horizontal",
            labelText: `[bold]{name}[/]\n{categoryX}: {valueY}`
          })
        })
      );
      series.strokes.template.setAll({ stroke: color, strokeWidth: 3 });
      series.fills.template.setAll({ fill: color, fillOpacity: 0.15 });
      series.bullets.push(function () {
        return am5.Bullet.new(root, {
          sprite: am5.Circle.new(root, {
            radius: 5,
            fill: color,
            stroke: color
          })
        });
      });
      series.set("setStateOnChildren", true);
      series.states.create("hover", {});
      series.mainContainer.set("setStateOnChildren", true);
      series.mainContainer.states.create("hover", {});
      series.strokes.template.states.create("hover", { strokeWidth: 4 });
      series.data.setAll(chartData);
      series.appear(0);
    });
    chart.set("scrollbarX", am5.Scrollbar.new(root, { orientation: "horizontal" }));
    const legend = chart.children.push(
      am5.Legend.new(root, {
        centerX: am5.p50,
        x: am5.p50
      })
    );
    legend.data.setAll(chart.series.values);
    am5exporting.Exporting.new(root, {
      menu: am5exporting.ExportingMenu.new(root, {}),
      filePrefix: "chart_customer_line",
      backgroundColor: am5.color(0xffffff),
      pdfOptions: {
        pageSize: "A4",
        pageOrientation: "landscape",
        addURL: false,
        title: "Biểu đồ sản lượng xuất hàng",
        scale: 3.125,
        extraSprites: [
          {
            sprite: am5.Label.new(root, {
              text: "MANHNB",
              fontSize: 200,
              fill: am5.color(0x444444),
              opacity: 0.28,
              x: 3200,
              y: 2400,
              centerX: am5.p100,
              centerY: am5.p100,
              rotation: -20,
              fontWeight: "bold"
            })
          }
        ]
      },
      pngOptions: {
        quality: 1,
        maintainPixelRatio: false,
        width: 3508,
        height: 2480,
        scale: 1,
        extraSprites: [
          {
            sprite: am5.Label.new(root, {
              text: "MANHNB",
              fontSize: 200,
              fill: am5.color(0x444444),
              opacity: 0.28,
              x: 3200,
              y: 2400,
              centerX: am5.p100,
              centerY: am5.p100,
              rotation: -20,
              fontWeight: "bold"
            })
          }
        ]
      },
      jpgOptions: {
        quality: 1,
        maintainPixelRatio: false,
        width: 3508,
        height: 2480,
        scale: 1,
        extraSprites: [
          {
            sprite: am5.Label.new(root, {
              text: "MANHNB",
              fontSize: 200,
              fill: am5.color(0x444444),
              opacity: 0.28,
              x: 3200,
              y: 2400,
              centerX: am5.p100,
              centerY: am5.p100,
              rotation: -20,
              fontWeight: "bold"
            })
          }
        ]
      },
      svgOptions: {
        width: 3508,
        height: 2480,
        extraSprites: [
          {
            sprite: am5.Label.new(root, {
              text: "MANHNB",
              fontSize: 200,
              fill: am5.color(0x444444),
              opacity: 0.28,
              x: 3200,
              y: 2400,
              centerX: am5.p100,
              centerY: am5.p100,
              rotation: -20,
              fontWeight: "bold"
            })
          }
        ]
      }
    });
    chart.appear(0, 0);
    return () => {
      root.dispose();
    };
  }, [chartData, customerList, minDate, maxDate]);

  return <div id="chartdiv-line" ref={chartRef} style={{ width: "100%", height: "500px", cursor: "default", boxShadow: '0 4px 24px 0 rgba(30, 41, 59, 0.12), 0 1.5px 4px 0 rgba(30, 41, 59, 0.10)' }} />;
};

export default ChartCustomerLine;
