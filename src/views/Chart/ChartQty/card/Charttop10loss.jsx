import React, { useLayoutEffect, useRef, useMemo } from "react";
import PropTypes from "prop-types";
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import * as am5exporting from "@amcharts/amcharts5/plugins/exporting";

const Charttop10loss = ({ data = [], title = "Top 10 Loss theo ngày (Line Chart)" }) => {
  const chartRef = useRef(null);

  // Chuẩn hóa dữ liệu: mỗi LBR_DESC là một series, mỗi ngày là một điểm
  const { chartData, lbrDescs, dates } = useMemo(() => {
    const chartData = [];
    const lbrDescs = Array.from(new Set(data.map(item => item.LBR_DESC)));
    const dates = Array.from(new Set(data.map(item => item.TRANS_DATE))).sort();
    dates.forEach(date => {
      const row = { year: date };
      lbrDescs.forEach(lbr => {
        const found = data.find(item => item.LBR_DESC === lbr && item.TRANS_DATE === date);
        row[lbr] = found ? Number(found.TOTAL) : 0;
      });
      chartData.push(row);
    });
    return { chartData, lbrDescs, dates };
  }, [data]);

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
        renderer: am5xy.AxisRendererY.new(root, { inversed: false })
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

    // Series
    lbrDescs.forEach((lbr, idx) => {
      const series = chart.series.push(
        am5xy.LineSeries.new(root, {
    name: lbr,
          xAxis: xAxis,
          yAxis: yAxis,
          valueYField: lbr,
          categoryXField: "year",
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: "horizontal",
            labelText: `[bold]{name}[/]\\n{categoryX}: {valueY}`
          })
        })
      );
      series.strokes.template.setAll({ strokeWidth: 3 });
      series.fills.template.setAll({ fillOpacity: 0.15 });
      series.bullets.push(function () {
        return am5.Bullet.new(root, {
          sprite: am5.Circle.new(root, {
            radius: 5,
            fill: series.get("fill")
          })
        });
      });
      series.set("setStateOnChildren", true);
      series.states.create("hover", {});
      series.mainContainer.set("setStateOnChildren", true);
      series.mainContainer.states.create("hover", {});
      series.strokes.template.states.create("hover", { strokeWidth: 4 });
      series.data.setAll(chartData);
      series.appear(1000);
    });

    // Scrollbar
    // chart.set("scrollbarX", am5.Scrollbar.new(root, {
    //   orientation: "horizontal",
    //   marginBottom: 20
    // }));

    // Legend
    const legend = chart.children.push(
      am5.Legend.new(root, {
        centerX: am5.p50,
        x: am5.p50
      })
    );
    legend.labels.template.setAll({
      fontSize: 13,
      fontWeight: 500,
      fill: am5.color(0x334155)
    });
    legend.markers.template.setAll({
      width: 16,
      height: 16,
      cornerRadius: 4
    });
    legend.itemContainers.template.setAll({
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 4,
      paddingRight: 8,
      marginRight: 8,
      marginLeft: 0,
      minHeight: 20
    });
    legend.itemContainers.template.states.create("hover", {});
    legend.itemContainers.template.events.on("pointerover", function (e) {
      e.target.dataItem.dataContext.hover();
    });
    legend.itemContainers.template.events.on("pointerout", function (e) {
      e.target.dataItem.dataContext.unhover();
    });
    legend.data.setAll(chart.series.values);

    chart.plotContainer.events.on("pointerout", function () {
      cursor.set("positionX", 1);
    });
    chart.plotContainer.events.on("pointerover", function () {
      cursor.set("positionX", undefined);
    });

    // Export menu
    am5exporting.Exporting.new(root, {
      menu: am5exporting.ExportingMenu.new(root, {}),
      filePrefix: "chart_top10_loss",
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

    // Title
    chart.children.unshift(
      am5.Label.new(root, {
      text: title,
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

    chart.appear(1000, 100);

    return () => {
      root.dispose();
    };
  }, [chartData, lbrDescs, title]);

  return (
    <div
      ref={chartRef}
      style={{
        width: "100%",
        height: "600px",
        background: "rgba(255,255,255,0.98)",
        borderRadius: 24,
        boxShadow: "0 4px 32px #008ffb22",
        padding: 0,
        margin: "0 auto"
      }}
    />
  );
};

Charttop10loss.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
    LBR_DESC: PropTypes.string.isRequired,
    TOTAL: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    TRANS_DATE: PropTypes.string.isRequired,
    })
  ),
  title: PropTypes.string,
};

export default Charttop10loss;