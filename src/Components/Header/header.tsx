import React, { useEffect, useState } from 'react';
import css from './header.module.css'
import { Link, useNavigate } from 'react-router-dom';

const HeaderComponent = () => {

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

    const handleLogout = () => {
        const token = localStorage.getItem("token") || "";

        fetch('http://localhost:8000/logout', {
            method: 'POST',
            headers: {
                Authorization: token
            }
        }).finally(() => {
            localStorage.removeItem("token");
            navigate('/login');
        });
    };



    return (
        <div id={css.headerBox}>

            <div id={css.optionBox}>

                <Link to={'/kalendarz'}><h3 className={css.optionSelect}>Kalendarz</h3></Link>

                <Link to={'/list_rezerwacja'}><h3 className={css.optionSelect}>List rezerwacji</h3></Link>

            </div>

            <div id={css.userBannerBox}>

                <div id={css.userBanner}>
                
                    <div>{user.map((u: any, i) => <div key={i}><b>{u.first_name} {u.last_name}</b></div>)}

                    </div>

                    <button onClick={handleLogout} id={css.logoutBtn}></button>

                </div>

            </div>
        </div>
    );
};

export default HeaderComponent;