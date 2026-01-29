import React, { useLayoutEffect, useRef, useMemo } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import * as am5exporting from "@amcharts/amcharts5/plugins/exporting";
import dayjs from "dayjs";

const ChartCustomer = ({ data, fromDate, toDate, customers }) => {
  const chartRef = useRef(null);

  // Chuẩn hóa dữ liệu: mỗi khách hàng là một field, mỗi ngày là một category
  const { chartData, customerList, dateArr } = useMemo(() => {
    // Lấy danh sách khách hàng duy nhất
    const customerList = customers && customers.length > 0
      ? customers
      : Array.from(new Set((data || []).map(item => item.CUSTOMER)));
    // Lấy danh sách ngày duy nhất, đã sắp xếp
    const dateArr = Array.from(new Set((data || []).map(item => item.TRANS_DATE))).sort();
    // Gom data thành dạng { year: date, [customer]: qty }
    const chartData = dateArr.map(date => {
      const row = { year: date };
      customerList.forEach(cus => {
        const found = (data || []).find(item => item.CUSTOMER === cus && item.TRANS_DATE === date);
        row[cus] = found ? Number(found.QTY) : 0;
      });
      return row;
    });
    return { chartData, customerList, dateArr };
  }, [data, customers]);

  useLayoutEffect(() => {
    if (!chartRef.current) return;
    const root = am5.Root.new(chartRef.current);
    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(am5xy.XYChart.new(root, {
      panX: false,
      panY: false,
      paddingLeft: 0,
      wheelX: "panX",
      wheelY: "zoomX",
      layout: root.verticalLayout
    }));

    // Tiêu đề biểu đồ
    chart.children.unshift(
      am5.Label.new(root, {
        text: `Biểu đồ sản lượng xuất hàng ngày - ${dayjs().format("YYYY-MM-DD")}`,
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

    // Legend
    const legend = chart.children.push(
      am5.Legend.new(root, {
        centerX: am5.p50,
        x: am5.p50
      })
    );

    // X Axis
    const xRenderer = am5xy.AxisRendererX.new(root, {
      cellStartLocation: 0.1,
      cellEndLocation: 0.9,
      minorGridEnabled: true
    });

    const xAxis = chart.xAxes.push(am5xy.CategoryAxis.new(root, {
      categoryField: "year",
      renderer: xRenderer,
      tooltip: am5.Tooltip.new(root, {})
    }));

    xRenderer.grid.template.setAll({ location: 1 });
    xAxis.data.setAll(chartData);

    // Y Axis
    const yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
      renderer: am5xy.AxisRendererY.new(root, { strokeOpacity: 0.1 })
    }));

    // Series
    function makeSeries(name, fieldName) {
      const series = chart.series.push(am5xy.ColumnSeries.new(root, {
        name,
        xAxis,
        yAxis,
        valueYField: fieldName,
        categoryXField: "year"
      }));

      series.columns.template.setAll({
        tooltipText: "{name}, {categoryX}:{valueY}",
        width: am5.percent(90),
        tooltipY: 0,
        strokeOpacity: 0
      });

      series.data.setAll(chartData);

      series.appear();

      // Add total value label on top of each column
      series.bullets.push(function () {
        return am5.Bullet.new(root, {
          sprite: am5.Label.new(root, {
            text: "{valueY}",
            centerX: am5.p50,
            centerY: am5.p20,
            dy: -32,
            fontSize: 14,
            fontWeight: "700",
            fill: am5.color(0x222222),
            populateText: true
          })
        });
      });

      legend.data.push(series);
    }

    customerList.forEach(cus => makeSeries(cus, cus));

    chart.appear(1000, 100);

    // Export menu
    am5exporting.Exporting.new(root, {
      menu: am5exporting.ExportingMenu.new(root, {}),
      filePrefix: "chart_customer_qty",
      backgroundColor: am5.color(0xffffff),
      pdfOptions: {
        pageSize: "A4",
        pageOrientation: "landscape",
        addURL: false,
        title: "Biểu đồ sản lượng xuất hàng theo ngày (Bar Chart)",
        scale: 3.125
      },
      pngOptions: {
        quality: 1,
        maintainPixelRatio: false,
        width: 3508,
        height: 2480,
        scale: 1
      },
      jpgOptions: {
        quality: 1,
        maintainPixelRatio: false,
        width: 3508,
        height: 2480,
        scale: 1
      },
      svgOptions: {
        width: 3508,
        height: 2480
      }
    });

    return () => {
      root.dispose();
    };
  }, [chartData, customerList]);

  return (
    <div
      ref={chartRef}
      style={{
        width: "100%",
        height: "500px",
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

export default ChartCustomer;