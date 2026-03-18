import React, { memo, useState, useEffect } from 'react';
import { Table, Pagination, Row, Col, Card, Grid, Button, Typography, Tag } from 'antd';

const TableList = memo(function TableList({
    getData,
    queryParams,
    columns,
    triger,
    mobile,
    rowSelection = null,
}) {
    const [gridLoading, setGridLoading] = useState(false);

    const [data, setData] = useState([]);

    useEffect(() => {
        filter();
    }, [triger]);

    const filter = async () => {
        setGridLoading(true);

        const param = new URLSearchParams({ ...queryParams });

        const resData = await getData(param);
        if (resData) {
            setTimeout(() => {
                setGridLoading(false);
            }, 900);
        }

        setData(resData?.data ?? []);
    };

    return (
        <div>
            <Row gutter={24}>
                <Col>
                    {/* TABLE */}
                    <Table
                        rowSelection={rowSelection || null}
                        columns={columns}
                        dataSource={data.map((item, index) => ({ ...item, key: index }))}
                        pagination={false}
                        loading={gridLoading}
                        bordered
                        size="small"
                        scroll={{
                            x: '100%',
                            y: 820,
                        }}
                    />
                </Col>
            </Row>
        </div>
    );
});

export default TableList;
