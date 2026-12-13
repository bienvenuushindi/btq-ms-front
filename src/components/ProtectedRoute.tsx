'use client'
import { usePathname, useRouter } from 'next/navigation';
import {useEffect, useState} from 'react';
import {useFetcher} from "@/app/hooks/useFetcher";
import {API_ENDPOINTS} from "@/lib/api";
import DataLoading from "@/components/state/Loading";
const ProtectedRoute = ({ children }) => {
    const router = useRouter();
    const pathname = usePathname();
    const [isAuthenticated, setIsAuthenticated] = useState(null);
    const { data, isLoading } = useFetcher(API_ENDPOINTS.CHECK_AUTH);
    const { data: currentUser, isLoading: isCurrentUserLoading } = useFetcher(API_ENDPOINTS.CURRENT_USER);

    useEffect(() => {
        const checkAuth = () => {
            if(!isLoading){
                if (data) {
                    setIsAuthenticated(data.authenticated);
                } else {
                    setIsAuthenticated(false);
                    router.push('/signin');
                }
            }
        };
        // Only check authentication if the status is not already set
        if (isAuthenticated === null) {
            checkAuth();
        }
    }, [data, isAuthenticated, isLoading, router]);

    useEffect(() => {
        if (!isCurrentUserLoading && currentUser?.must_change_password && pathname !== '/account') {
            router.replace('/account');
        }
    }, [currentUser, isCurrentUserLoading, pathname, router]);

    if (isLoading || isCurrentUserLoading || isAuthenticated === null || (currentUser?.must_change_password && pathname !== '/account')) {
        return <DataLoading />;
    }

    return isAuthenticated ? <>{children}</> : null;
};

export default ProtectedRoute;
