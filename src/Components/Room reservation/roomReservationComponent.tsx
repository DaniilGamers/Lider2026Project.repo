import React, { useEffect, useState } from 'react';
import css from './roomReservationComponent.module.css'
import { useCreateMenu } from '../../Context/CreateMenuContext';
import { useNavigate } from 'react-router-dom';

const RoomReservationComponent = () => {

    const { openMenu } = useCreateMenu()

    const {optionId} = useCreateMenu()

    const { setSelectedIdEdit } = useCreateMenu()

    const [listData, setListData] = useState([])

    const [sala, setSala] = useState([])

    const [historia, setHistoria] = useState([])

    const [user, setUser] = useState<any[]>([])

    const [selectedId, setSelectedId] = useState<number | null>(null);

    const navigate = useNavigate();

    useEffect(() => {
       
            fetch('http://localhost:8000/rezerwacje')
            .then(res => res.json())
            .then(data => setListData(data))
            .catch(err => console.log(err));

            fetch('http://localhost:8000/sala')
            .then(res => res.json())
            .then(data => setSala(data))
            .catch(err => console.log(err));

            fetch('http://localhost:8000/historia')
            .then(res => res.json())
            .then(data => setHistoria(data))
            .catch(err => console.log(err));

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

        },[navigate]
    )

    const currentUser = user[0];

    const fullName = currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : "Nieznany";

    const isAdmin = currentUser?.is_superuser === 1;

    function formatDate(dateString: any) {
    return new Date(dateString).toLocaleString("UTC", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
        });
    }

    const handleDeletion = async (e: React.MouseEvent) => {
        e.preventDefault();

        if (!selectedId) {
            alert("Wybierz rezerwację do usunięcia!");
            return;
        }

        
        const reservationDelData = {
            imie_uzytkownika: fullName
        };

        try {
            // Передаем ID переменной прямо в строке запроса через знак "?"
            const response = await fetch(`http://localhost:8000/rezerwacje?select=${selectedId}`, {
                method: 'DELETE',
                headers: {
                'Content-Type': 'application/json',
                'Authorization': localStorage.getItem("token") || ""
            },
            body: JSON.stringify(reservationDelData),
                
            });

            const data = await response.json();
            
            if (data.status === "success") {
                setListData(listData.filter((item: any) => item.id !== selectedId));
                setSelectedId(null);
                window.location.reload();
            } else {
                alert("Błąd: " + data.message);
            }
        } catch (error) {
            console.error("Ошибка запроса:", error);
            alert("Błąd połączenia z serwerem");
        }
    };




    return (
        <div id={css.mainBox}>
            <div id={css.reservationsBox}>
                <h1>List rezerwacji</h1>
                <div id={css.listReservationMainBox}>
                    <div id={css.listBox}>

                        {listData.map((d: any, i) => {
                            const currentId = d.id;
                            const isSelected = selectedId === currentId;
                            const canSelect = isAdmin || d.imie_uzytkownika === fullName;


                            return (
                                <h4 
                                    key={i} 
                                    className={`${css.listOptions} ${isSelected ? css.activeOption : ''}`} 
                                    onClick={() => {
                                        if (!canSelect) return;
                                        setSelectedIdEdit(d.id);
                                        setSelectedId(currentId);
                                        console.log(currentId);
                                    }}
                                >
                                    {d.imie_uzytkownika}, {d.nazwa}, Pojemność: {d.pojemnosc}, sala:{' '}
                                    {sala.map((s: any) => d.rodzaj_id === s.id && s.rodzaj_sala)},{' '}
                                    {formatDate(d.date)}
                                </h4>
                            );
                        })}

                    </div>
                    <div id={css.reservationNavBox}>

                        {user.map((u: any, i) =>

                        <div id={css.reservationOptionBox} key={i}>

                            <button className={u.is_superuser === 0 ? css.userButton : css.adminButton} onClick={() => {

                                if(u.is_superuser === 0)
                                    {
                                    optionId('1'); 
                                    openMenu('addEditReserve')
                                    }
                                
                                }}>Stworzyć</button>
                            <button className={u.is_superuser === 0 ? css.userButton : css.adminButton} onClick={() => {
                                if(u.is_superuser === 0)
                                    {
                                    optionId('2'); 
                                    openMenu('addEditReserve')
                                    }
                                }}>Edytować</button>
                            <button className={css.userButton} onClick={handleDeletion}>Anulować</button>

                        </div>)

                            }

                        <div id={css.reservationHistoryBox}>

                            {historia.map((h: any, i) => <h5 key={i}>{h.opis}</h5>)}
                            
                        </div>

                    </div>
                </div>
               
            </div>
        </div>
    );
};

export default RoomReservationComponent;