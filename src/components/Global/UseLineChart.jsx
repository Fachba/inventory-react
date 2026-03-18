import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';

const UseLineChart = ({ titleChart, xValue, yValue }) => {
    const option = useMemo(
        () => ({
            title: {
                text: titleChart,
            },
            tooltip: {
                trigger: 'axis',
            },
            xAxis: {
                type: 'category',
                data: xValue,
            },
            yAxis: {
                type: 'value',
            },
            series: [
                {
                    name: titleChart,
                    type: 'line',
                    data: yValue,
                    smooth: false,
                    areaStyle: {},
                },
            ],
            grid: {
                left: 20,
                right: 20,
                bottom: 40,
                top: 60,
                containLabel: true,
            },
        }),
        [titleChart, xValue, yValue]
    );

    return <ReactECharts option={option} style={{ height: 700 }} notMerge={true} />;
};

export default UseLineChart;
