import { SendRequest } from '../components/Global/ApiRequest';

const getAllMutasiStockIN = async (queryParams) => {
    const response = await SendRequest({
        method: 'get',
        prefix: `api/stock-in?${queryParams.toString()}`,
    });
    return response;
};

const getDetailStockInById = async (stock_mutation_id) => {
    const response = await SendRequest({
        method: 'get',
        prefix: `api/stock-in/${stock_mutation_id}`,
    });
    return response.data;
};

const createStockIn = async (queryParams) => {
    const response = await SendRequest({
        method: 'post',
        prefix: `api/stock-in`,
        params: queryParams,
    });
    return response.data;
};

const deleteStockIn = async (queryParams) => {
    const response = await SendRequest({
        method: 'delete',
        prefix: `api/stock-in/${queryParams}`,
    });
    return response.data;
};

export { getAllMutasiStockIN, getDetailStockInById, createStockIn, deleteStockIn };
