import { SendRequest } from '../components/Global/ApiRequest';

const getAllProduct = async (queryParams) => {
    const response = await SendRequest({
        method: 'get',
        prefix: `api/inventory?${queryParams.toString()}`,
    });
    return response;
};

export { getAllProduct };
