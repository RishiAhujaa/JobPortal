import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const ProtectedRoute = ({children}) => {
    const {user} = useSelector(store=>store.auth);

    const navigate = useNavigate();

    const isAllowed = user && user.role === 'recruiter';

    useEffect(()=>{
        if(!isAllowed){
            navigate("/");
        }
    },[isAllowed]);

    if(!isAllowed) return null;

    return (
        <>
        {children}
        </>
    )
};
export default ProtectedRoute;