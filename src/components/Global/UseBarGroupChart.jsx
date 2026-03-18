import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';

const UseBarGroupChart = ({ titleChart, xValue, yValue }) => {

    const seriesDefault = {
        label: {
            show: true,
            position: 'top',
        },
    };

    const seriesData = useMemo(() => {
        return yValue.map((item) => {
            return {
                name: item.name,
                type: 'bar',
                data: item.data,
                ...seriesDefault,
            };
        });
    }, [yValue]);

    const option = useMemo(
        () => ({
            title: {
                text: titleChart,
            },

            tooltip: {
                trigger: 'axis',
            },

            grid: {
                left: 40,
                right: 40,
                top: 60,
                bottom: 40,
            },

            xAxis: {
                type: 'category',
                data: xValue,
            },

            yAxis: {
                type: 'value',
            },

            series: seriesData,
        }),
        [titleChart, xValue, seriesData]
    );

    return <ReactECharts option={option} style={{ height: 700 }} />;
};

export default UseBarGroupChart;