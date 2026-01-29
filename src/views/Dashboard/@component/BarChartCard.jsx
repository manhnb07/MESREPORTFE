import React, { useLayoutEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import * as am5exporting from "@amcharts/amcharts5/plugins/exporting";
import dayjs from "dayjs";

const BarChartCard = ({ data, title = 'Biểu đồ sản lượng theo Model' }) => {
  const chartRef = useRef(null);

  useLayoutEffect(() => {
    if (!chartRef.current) return;

    // Create root and chart
    const root = am5.Root.new(chartRef.current);
    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(am5xy.XYChart.new(root, {
      panX: false,
      panY: false,
      wheelX: "panX",
      wheelY: "zoomX",
      layout: root.verticalLayout,
      background: am5.Rectangle.new(root, {
        fill: am5.color(0xffffff),
        fillOpacity: 1
      })
    }));

    // Data mapping
    const chartData = (Array.isArray(data) ? data : []).map((item, idx) => ({
      category: item.model,
      value: Number(item.total),
      columnSettings: {
        fill: chart.get("colors").next()
      }
    }));

    // X Axis
    const xRenderer = am5xy.AxisRendererX.new(root, {
      cellStartLocation: 0.1,
      cellEndLocation: 0.9,
      minGridDistance: 50
    });

    const xAxis = chart.xAxes.push(am5xy.CategoryAxis.new(root, {
      categoryField: "category",
      renderer: xRenderer,
      tooltip: am5.Tooltip.new(root, {})
    }));

    xRenderer.grid.template.setAll({ location: 1 });
    xRenderer.labels.template.setAll({ multiLocation: 0.5 });
    xAxis.data.setAll(chartData);

    // Y Axis
    const yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
      renderer: am5xy.AxisRendererY.new(root, { strokeOpacity: 0.1 })
    }));

    // Series
    const series = chart.series.push(am5xy.ColumnSeries.new(root, {
      xAxis: xAxis,
      yAxis: yAxis,
      valueYField: "value",
      categoryXField: "category"
    }));

    series.columns.template.setAll({
      tooltipText: "{categoryX}: {valueY}",
      width: am5.percent(90),
      tooltipY: 0,
      strokeOpacity: 0,
      templateField: "columnSettings"
    });

    series.data.setAll(chartData);

    // Add total value label on top of each column
    series.bullets.push(function () {
      return am5.Bullet.new(root, {
        sprite: am5.Label.new(root, {
          text: "{valueY}",
          centerX: am5.p50,
          centerY: am5.p100,
          dy: -8,
          fontSize: 14,
          fontWeight: "700",
          fill: am5.color(0x1976d2),
          populateText: true
        })
      });
    });

    // Title
    chart.children.unshift(
      am5.Label.new(root, {
        text: `Sản lượng theo từng Model - ${dayjs().format("YYYY-MM-DD")}`,
        fontSize: 20,
        fontWeight: "600",
        textAlign: "center",
        x: am5.p50,
        centerX: am5.p50,
        paddingTop: -6,
        paddingBottom: 8,
        fill: am5.color(0x2563eb),
        shadowColor: am5.color(0x2563eb),
        shadowBlur: 1,
        shadowOffsetY: 1,
        lineHeight: 1.2
      })
    );

    // Export menu
    am5exporting.Exporting.new(root, {
      menu: am5exporting.ExportingMenu.new(root, {}),
      filePrefix: "chart_model_qty",
      backgroundColor: am5.color(0xffffff),
      pdfOptions: {
        pageSize: "A4",
        pageOrientation: "landscape",
        addURL: false,
        title: title,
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
        height: 2480
      }
    });

    // Animation
    series.appear();
    chart.appear(1000, 100);

    // Cleanup
    return () => {
      root.dispose();
    };
  }, [data, title]);

  return (
    <div
      ref={chartRef}
      style={{
        width: "100%",
        height: "390px",
        minWidth: 0,
        background: "rgba(255,255,255,0.98)",
        borderRadius: 24,
        boxShadow: "0 4px 32px #008ffb22",
        padding: 0,
        margin: 0
      }}
    />
  );
};

BarChartCard.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      model: PropTypes.string.isRequired,
      total: PropTypes.number.isRequired,
    })
  ).isRequired,
  title: PropTypes.string,
};

export default BarChartCard; 