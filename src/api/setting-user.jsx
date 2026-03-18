import { SendRequest } from '../components/Global/ApiRequest';

const getAllUser = async (queryParams) => {
    const response = await SendRequest({
        method: 'get',
        prefix: `users?${queryParams.toString()}`,
    });
    return response;
};

const getUserById = async (userId) => {
    const response = await SendRequest({
        method: 'get',
        prefix: `users/${userId}`,
    });
    return response;
};

const createUser = async (queryParams) => {
    const response = await SendRequest({
        method: 'post',
        prefix: `users`,
        params: queryParams,
    });
    return response.data;
};

const updateUser = async (user_id, queryParams) => {
    const response = await SendRequest({
        method: 'put',
        prefix: `users/${user_id}`,
        params: queryParams,
    });
    return response.data;
};

const deleteUser = async (queryParams) => {
    const response = await SendRequest({
        method: 'delete',
        prefix: `users/${queryParams}`,
    });
    return response.data;
};

export { getAllUser, getUserById, createUser, updateUser, deleteUser };
