import React, { useLayoutEffect, useRef, useMemo } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import * as am5exporting from "@amcharts/amcharts5/plugins/exporting";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);

// Dữ liệu mẫu dạng line
const rawData = [
  { year: "1930", italy: 1, germany: 5, uk: 3 },
  { year: "1934", italy: 1, germany: 2, uk: 6 },
  { year: "1938", italy: 2, germany: 3, uk: 1 },
  { year: "1950", italy: 3, germany: 4, uk: 1 },
  { year: "1954", italy: 5, germany: 1, uk: 2 },
  { year: "1958", italy: 3, germany: 2, uk: 1 },
  { year: "1962", italy: 1, germany: 2, uk: 3 },
  { year: "1966", italy: 2, germany: 1, uk: 5 },
  { year: "1970", italy: 3, germany: 5, uk: 2 },
  { year: "1974", italy: 4, germany: 3, uk: 6 },
  { year: "1978", italy: 1, germany: 2, uk: 4 }
];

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

// Hàm chuyển đổi data động từ API sang dạng line chart, luôn đủ ngày
function transformLineData(data, fromDate, toDate, customers) {
  if (!data || !Array.isArray(data) || data.length === 0 || !fromDate || !toDate || !customers || customers.length === 0) return rawData;
  const dateArr = getDateRangeArray(fromDate, toDate);
  // Gom data theo ngày
  const grouped = {};
  data.forEach(item => {
    if (!grouped[item.TRANS_DATE]) grouped[item.TRANS_DATE] = { year: item.TRANS_DATE };
    grouped[item.TRANS_DATE][item.CUSTOMER] = item.QTY;
  });
  // Đảm bảo mỗi ngày đều có đủ trường khách hàng (nếu thiếu thì để null)
  const result = dateArr.map(date => {
    const row = { year: date };
    customers.forEach(cus => {
      row[cus] = grouped[date]?.[cus] ?? null;
    });
    return row;
  });
  return result;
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

const ChartCustomerLine = ({ data, fromDate, toDate }) => {
  const chartRef = useRef(null);
  // Tối ưu: chỉ tính lại khi data thay đổi
  const customerSet = useMemo(() => (data && data.length > 0 && data[0] && data[0].CUSTOMER)
    ? Array.from(new Set(data.map(item => item.CUSTOMER)))
    : ["italy", "germany", "uk"], [data]);
  // Ưu tiên fromDate/toDate từ props, nếu không có thì lấy từ data
  let minDate = fromDate, maxDate = toDate;
  if (!minDate || !maxDate) {
    const dates = (data && data.length > 0 ? data : rawData).map(i => i.TRANS_DATE || i.year).filter(Boolean);
    if (dates.length) {
      minDate = dates.reduce((a, b) => a < b ? a : b);
      maxDate = dates.reduce((a, b) => a > b ? a : b);
    } else {
      minDate = maxDate = dayjs().format('YYYY-MM-DD');
    }
  }
  const chartData = useMemo(() => transformLineData(data && data.length > 0 ? data : rawData, minDate, maxDate, customerSet), [data, minDate, maxDate, customerSet]);
  const colorPalette = [0x4f8cff, 0x6dd3fa, 0x7ed957, 0xffb347, 0xff6961, 0x9b59b6, 0x34495e];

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

    // Thêm tiêu đề cho biểu đồ
    chart.children.unshift(
      am5.Label.new(root, {
        text: `Sản Lượng Xuất Hàng Theo Ngày - ${dayjs().format("YYYY-MM-DD")}`,
        fontSize: 20,
        fontWeight: "600",
        textAlign: "center",
        x: am5.p50,
        centerX: am5.p50,
        paddingTop: -6,
        paddingBottom: 8,
        fill: am5.color(0x2563eb), // xanh dịu
        shadowColor: am5.color(0x2563eb),
        shadowBlur: 1,
        shadowOffsetY: 1,
        lineHeight: 1.2
      })
    );

    // X Axis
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

    // Y Axis
    const yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        maxPrecision: 0,
        renderer: am5xy.AxisRendererY.new(root, {})
      })
    );

    // Cursor
    const cursor = chart.set("cursor", am5xy.XYCursor.new(root, {
      alwaysShow: true,
      xAxis: xAxis,
      positionX: 1
    }));
    cursor.lineY.set("visible", false);
    cursor.lineX.set("focusable", true);

    // Series cho từng khách hàng động
    // Đảm bảo thứ tự khách hàng đồng bộ giữa các biểu đồ
    // const customerOrder = ["DESAY", "SMP", "SUNWODA", "NVT", "SUNWODA INDIA"];
    // customerSet.sort((a, b) => customerOrder.indexOf(a) - customerOrder.indexOf(b));
    customerSet.forEach((customer, idx) => {
      const color = getColor(idx, customerSet.length);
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
      series.appear(0); // Tắt animation để load nhanh hơn
    });

    // Scrollbar
    chart.set("scrollbarX", am5.Scrollbar.new(root, {
      orientation: "horizontal",
      marginBottom: 20,
      height: 6,
      start: 0,
      end: 1
    }));
    // Tùy chỉnh style thanh scrollbar và nút kéo
    const scrollbar = chart.get("scrollbarX");
    if (scrollbar) {
      scrollbar.get("background").setAll({ fill: am5.color(0xf0f4ff), fillOpacity: 1 });
      scrollbar.thumb.setAll({ fill: am5.color(0x2563eb), fillOpacity: 0.7, height: 6, cornerRadius: 3 });
      if (scrollbar.thumbGrip) {
        scrollbar.thumbGrip.setAll({
          width: 5,
          height: 5,
          fill: am5.color(0x6dd3fa),
          fillOpacity: 0.8,
          stroke: am5.color(0x2563eb),
          cornerRadius: 5,
          marginTop: 0,
          marginBottom: 0
        });
      }
    }

    // Legend
    const legend = chart.children.push(
      am5.Legend.new(root, {
        centerX: am5.p50,
        x: am5.p50
      })
    );
    // Legend nhỏ gọn
    legend.labels.template.setAll({
      fontSize: 13,
      fontWeight: 500,
      fill: am5.color(0x334155),
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
    });
    legend.markers.template.setAll({
      width: 16,
      height: 16,
      cornerRadius: 4,
      paddingRight: 4,
      paddingLeft: 0,
    });
    legend.itemContainers.template.setAll({
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 4,
      paddingRight: 8,
      marginRight: 8,
      marginLeft: 0,
      minHeight: 20,
    });
    legend.itemContainers.template.states.create("hover", {});
    legend.itemContainers.template.events.on("pointerover", function (e) {
      e.target.dataItem.dataContext.hover();
    });
    legend.itemContainers.template.events.on("pointerout", function (e) {
      e.target.dataItem.dataContext.unhover();
    });
    legend.data.setAll(chart.series.values);

    chart.plotContainer.events.on("pointerout", function(){
      cursor.set("positionX", 1)
    });
    chart.plotContainer.events.on("pointerover", function(){
      cursor.set("positionX", undefined)
    });

    // Export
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

    chart.appear(0, 0); // Tắt animation để load nhanh hơn
    return () => {
      root.dispose();
    };
  }, [chartData, customerSet]);

  return <div id="chartdiv-line" ref={chartRef} style={{ width: "100%", height: "680px", cursor: "default", boxShadow: '0 4px 24px 0 rgba(30, 41, 59, 0.12), 0 1.5px 4px 0 rgba(30, 41, 59, 0.10)' }} />;
};

export default ChartCustomerLine;
