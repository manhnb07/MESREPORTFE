import React, { useLayoutEffect, useRef, useMemo } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import * as am5exporting from "@amcharts/amcharts5/plugins/exporting";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);

// Dữ liệu mẫu
const rawData = [
];

// Chuyển đổi dữ liệu sang dạng phù hợp cho amCharts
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

// Lấy danh sách khách hàng duy nhất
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

function transformData(data, dateArr, customers) {
  const grouped = {};
  data.forEach(item => {
    if (!grouped[item.TRANS_DATE]) grouped[item.TRANS_DATE] = { TRANS_DATE: item.TRANS_DATE, __total: 0 };
    grouped[item.TRANS_DATE][item.CUSTOMER] = item.QTY;
    grouped[item.TRANS_DATE].__total += item.QTY;
  });
  return dateArr.map(date => {
    const row = { TRANS_DATE: date, __total: 0 };
    customers.forEach(cus => {
      row[cus] = grouped[date]?.[cus] ?? 0;
      row.__total += row[cus];
    });
    return row;
  });
}

const ChartCustomer = ({ data, fromDate, toDate }) => {
  const chartRef = useRef(null);
  const customers = useMemo(() => getCustomers(data && data.length > 0 ? data : rawData), [data]);
  const dateArr = useMemo(() => getDateRangeArray(fromDate, toDate), [fromDate, toDate]);
  const dataTransformed = useMemo(() => transformData(data && data.length > 0 ? data : rawData, dateArr, customers), [data, dateArr, customers]);

  useLayoutEffect(() => {
    if (!chartRef.current) return; // Đảm bảo ref đã mount
    const root = am5.Root.new(chartRef.current);
    root.setThemes([am5themes_Animated.new(root)]);
    const chart = root.container.children.push(
      am5xy.XYChart.new(root, {
        panX: false,
        panY: false,
        wheelX: "panX",
        wheelY: "zoomX",
        layout: root.verticalLayout,
        background: am5.Rectangle.new(root, {
          fill: am5.color(0xffffff),
          fillOpacity: 1
        })
      })
    );
    chart.set("scrollbarX", am5.Scrollbar.new(root, { orientation: "horizontal" }));
    const xAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(root, {
        categoryField: "TRANS_DATE",
        renderer: am5xy.AxisRendererX.new(root, { minorGridEnabled: true }),
        tooltip: am5.Tooltip.new(root, {})
      })
    );
    xAxis.data.setAll(dataTransformed);
    const yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        min: 0,
        renderer: am5xy.AxisRendererY.new(root, { strokeOpacity: 0.1 })
      })
    );
    const legend = chart.children.push(
      am5.Legend.new(root, { centerX: am5.p50, x: am5.p50 })
    );
    customers.forEach((customer, idx) => {
      const color = getColor(idx, customers.length);
      const series = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          name: customer,
          stacked: true,
          xAxis: xAxis,
          yAxis: yAxis,
          valueYField: customer,
          categoryXField: "TRANS_DATE",
          tooltip: am5.Tooltip.new(root, {
            labelText: "Khách hàng: {name}\nNgày: {categoryX}\nSố lượng: {valueY}\nTổng ngày: {totalQty}"
          })
        })
      );
      series.data.setAll(dataTransformed.map(row => ({ ...row, totalQty: row.__total })));
      series.bullets.push(function () {
        return am5.Bullet.new(root, {
          sprite: am5.Label.new(root, {
            text: "{valueY}",
            fill: root.interfaceColors.get("alternativeText"),
            centerY: am5.p50,
            centerX: am5.p50,
            populateText: true
          })
        });
      });
      series.columns.template.setAll({
        tooltipText: "Khách hàng: {name}\nNgày: {categoryX}\nSố lượng: {valueY}\nTổng ngày: {totalQty}",
        tooltipY: 0,
        fill: color,
        stroke: color
      });
      legend.data.push(series);
    });
    am5exporting.Exporting.new(root, {
      menu: am5exporting.ExportingMenu.new(root, {}),
      filePrefix: "chart_customer",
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
    chart.children.unshift(
      am5.Label.new(root, {
        text: "Biểu đồ sản lượng xuất hàng theo ngày (Bar Chart)",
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
    chart.appear(0, 0);
    return () => {
      root.dispose();
    };
  }, [dataTransformed, customers]);

  return <div id="chartdiv" ref={chartRef} style={{ width: "100%", height: "500px", cursor: "default", boxShadow: '0 4px 24px 0 rgba(30, 41, 59, 0.12), 0 1.5px 4px 0 rgba(30, 41, 59, 0.10)' }} />;
};

export default ChartCustomer;
