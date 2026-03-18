import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';

const UseBarChart = ({ titleChart, xValue, yValue }) => {
    const colors = [
        '#5470C6',
        '#91CC75',
        '#FAC858',
        '#EE6666',
        '#73C0DE',
        '#3BA272',
        '#FC8452',
        '#9A60B4',
        '#EA7CCC',
    ];

    const colorsRand = useMemo(() => {
        return xValue.map(() => {
            return '#' + Math.floor(Math.random() * 16777215).toString(16);
        });
    }, [xValue]);

    const option = useMemo(
        () => ({
            title: {
                text: titleChart,
            },
            tooltip: {
                trigger: 'axis',
            },

            grid: {
                left: 0,
                right: 40,
                top: 60,
                bottom: 40,
            },

            xAxis: {
                type: 'value',
            },

            yAxis: {
                type: 'category',
                data: xValue,
            },

            series: [
                {
                    name: 'Qty Sell',
                    type: 'bar',
                    data: yValue,

                    // itemStyle: {
                    //     color: (params) => {
                    //         return colors[params.dataIndex % colors.length];
                    //     },
                    //     borderRadius: [0, 6, 6, 0]
                    // },
                    itemStyle: {
                        color: (params) => colorsRand[params.dataIndex],
                        borderRadius: [0, 6, 6, 0],
                    },

                    label: {
                        show: true,
                        position: 'right',
                    },
                },
            ],
        }),
        [titleChart, xValue, yValue]
    );

    return <ReactECharts option={option} style={{ height: 700 }} />;
};

export default UseBarChart;
