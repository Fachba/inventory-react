const handleLogOut = () => {
    localStorage.removeItem('Auth');
    localStorage.removeItem('session');
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('username');
    localStorage.removeItem('first_name');
    window.location.replace('/signin');
}

export default handleLogOut;