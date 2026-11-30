import React, { useEffect, useState } from 'react';
import css from './footer.module.css'
import { Link, useNavigate } from 'react-router-dom';

const FooterComponent = () => {

    const [user, setUser] = useState<any[]>([])

    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate('/login');
            return;
        }

        fetch('http://localhost:8000/me', {
            headers: {
                Authorization: token
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === "success" && data.user) {
                setUser([data.user]);
            } else {
                localStorage.removeItem("token");
                navigate('/login');
            }
        })
        .catch(err => console.log(err));
    }, [navigate]);

    return (
        <div id={css.footerBox}>

            {user.map((u: any, i) => <div key={i}>{u.is_superuser === 1 && (<Link to={'/panel_admina'}><div id={css.adminBtn}></div></Link>)}</div>)}
            
        </div>
    );
};

export default FooterComponent;