// import React, { createContext, useContext, useState } from 'react';

// const BreadcrumbContext = createContext();

// export const BreadcrumbProvider = ({ children }) => {
//     const [breadcrumbItems, setBreadcrumbItems] = useState([]);
//     const [isFullScreen, setIsFullScreen] = useState(false);

//     return (
//         <BreadcrumbContext.Provider value={{ breadcrumbItems, setBreadcrumbItems }}>
//             {children}
//         </BreadcrumbContext.Provider>
//     );
// };

// export const useBreadcrumb = () => useContext(BreadcrumbContext);

// contexts/AppContext.js
import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    // Breadcrumb state
    const [breadcrumbItems, setBreadcrumbItems] = useState([]);
    // full screen state
    const [isFullScreen, setIsFullScreen] = useState(false);
    // menu full screen state
    const [menuFullScreen, setMenuFullScreen] = useState('');

    return (
        <AppContext.Provider value={{
            // Breadcrumb
            breadcrumbItems,
            setBreadcrumbItems,

            //full screen
            isFullScreen,
            setIsFullScreen,

            //menu full screen
            menuFullScreen,
            setMenuFullScreen
        }}>
            {children}
        </AppContext.Provider>
    );
};

// Custom hooks untuk memisahkan concerns
export const useBreadcrumb = () => {
    const context = useContext(AppContext);
    return {
        breadcrumbItems: context.breadcrumbItems,
        setBreadcrumbItems: context.setBreadcrumbItems
    };
};

export const useFullScreen = () => {
    const context = useContext(AppContext);
    return {
        isFullScreen: context.isFullScreen,
        setIsFullScreen: context.setIsFullScreen
    };
};

export const useMenuFullScreen = () => {
    const context = useContext(AppContext);
    return {
        menuFullScreen: context.menuFullScreen,
        setMenuFullScreen: context.setMenuFullScreen
    };
};

// Atau gunakan langsung semua state
export const useApp = () => useContext(AppContext);