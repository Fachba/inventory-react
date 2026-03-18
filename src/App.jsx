import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SignIn from './pages/auth/SignIn';
import { ProtectedRoute } from './ProtectedRoute';

// master
import IndexProduct from './pages/master/product/IndexProduct';

// stock
import IndexMutasiStock from './pages/stock/mutasi-stock/IndexMutasiStock';
import { getSessionData } from './components/Global/Formatter';
import { ConfigProvider } from 'antd';

const App = () => {
    const session = getSessionData();
    const isadmin = session?.user?.user_id;

    return (
        <ConfigProvider
            theme={{
                components: {
                    Input: { fontSize: 16 },
                    Select: { fontSize: 16 },
                    DatePicker: { fontSize: 16 },
                    Table: { fontSize: 16 },
                },
            }}
        >
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Navigate to="/signin" />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/master" element={<ProtectedRoute />}>
                        <Route path="product/:id" element={<IndexProduct />} />
                    </Route>
                    <Route path="/stock" element={<ProtectedRoute />}>
                        <Route path="in/:id" element={<IndexMutasiStock />} />
                    </Route>
                    <Route path="/stock" element={<ProtectedRoute />}>
                        <Route path="out/:id" element={<IndexMutasiStock />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </ConfigProvider>
    );
};

export default App;
