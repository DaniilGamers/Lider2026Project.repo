import React, { useEffect, useState } from 'react';
import css from '../Add-Edit/AddEditReservationComponent.module.css'
import { useCreateMenu } from '../../../Context/CreateMenuContext';
import { useNavigate } from 'react-router-dom';

const AddEditReservationComponent = () => {

    const { activeMenu, closeMenu } = useCreateMenu();

    const {optionMenu} = useCreateMenu();

    const {selectedIdEdit} = useCreateMenu()

    const navigate = useNavigate()
    
    const [salaList, setSalaList] = useState([]);

    let optionText = "";

    const [user, setUser] = useState<any[]>([])

    const [nazwa, setNazwa] = useState("")

    const [pojemnosc, setPojemnosc] = useState("")

    const [rodzaj, setRodzaj] = useState("0");

    const [data, setData] = useState("");

    const minDateTimeUTC = new Date().toISOString().slice(0, 16);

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

        fetch('http://localhost:8000/sala')
            .then(res => res.json())
            .then(data => {
                setSalaList(data);
                
                if (data.length > 0) {
                    setRodzaj(data[0].id); 
                }
            })
            .catch(err => console.log(err));

        if(optionMenu === '1')
            {
                setNazwa('');
                setPojemnosc('');
                setRodzaj('');
                setData('');
            }

        if(optionMenu === '2')
            {
                fetch(`http://localhost:8000/rezerwacjeEdit?select=${selectedIdEdit}`)
                .then(res => res.json())
                .then(data => {
                    
                    if (data && data.length > 0) {
                        const reservation = data[0];
                        
                        
                        setNazwa(reservation.nazwa);
                        setPojemnosc(reservation.pojemnosc.toString());
                        setRodzaj(reservation.rodzaj_id.toString());
                        
                        
                        if (reservation.date) {
                            const formattedDate = new Date(new Date(reservation.date).getTime() - new Date(reservation.date).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                            setData(formattedDate);
                        }
                    }
                })
                .catch(err => console.log("Błąd ładowania:", err))
            
            }
    }, [optionMenu, selectedIdEdit, navigate]
);
    const handleSubmit = () => {
    
    if (!nazwa.trim() || !pojemnosc || !rodzaj || !data) {
        alert("Wszystkie pola są wymagane!");
        return;
    }

    
    const formattedDate = data.replace('T', ' ') + ':00';

    const currentUser = user[0];

    const fullName = currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : "Nieznany";

    
    const reservationData = {
        imie_uzytkownika: fullName,
        nazwa: nazwa,
        pojemnosc: Number(pojemnosc),
        rodzaj: rodzaj,
        data: formattedDate
    };

    if(optionMenu === '1'){
        fetch('http://localhost:8000/rezerwacje', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': localStorage.getItem("token") || ""
            },
            body: JSON.stringify(reservationData),
        })
        .then(res => {
        if (!res.ok) {
            return res.json().then(errData => {
                throw new Error(errData.message || 'Server Internal Error');
            });
        }
        return res.json();
        })
        .then(result => {
            
            setNazwa(""); setPojemnosc(""); setData(""); setRodzaj("0");
            closeMenu();
            window.location.reload();
        })
        .catch(err => {
            alert(err.message); 
        });
    }
    if(optionMenu === '2'){
        fetch(`http://localhost:8000/rezerwacje?select=${selectedIdEdit}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': localStorage.getItem("token") || ""
            },
            body: JSON.stringify(reservationData),
        })
        .then(res => {
        if (!res.ok) {
            return res.json().then(errData => {
                throw new Error(errData.message || 'Server Internal Error');
            });
        }
        return res.json();
        })
        .then(result => {
            
            setNazwa(""); setPojemnosc(""); setData(""); setRodzaj("0");
            closeMenu();
            window.location.reload();
        })
        .catch(err => {
            alert(err.message); 
        });
    }
};

    

    if (activeMenu !== 'addEditReserve') return null;

    if(optionMenu === '1')
        {
            optionText = "Dodać";
        }
    else if(optionMenu === '2')
        {
            optionText = "Edytować";
        }
    
    if (Number(pojemnosc) < 0)
        {
            setPojemnosc("0")
        }
    
    return (
        <div className={css.mainBox} onClick={() => closeMenu()}>

            <div id={css.reservationAddEditBox} onClick={(e) => e.stopPropagation()}>

                <div id={css.inputMainBox}>

                    <br/>

                    <h3>Nazwa rezerwacji</h3>

                    <input type='text' value={nazwa} onChange={(e: any) => setNazwa(e.target.value)} style={{width: "80%", borderRadius: "15px", borderWidth: "1px", height: "25px", fontSize: "15px", textAlign: "center"}} />

                    <br/>

                    <h3>Ilość osób</h3>

                    <input type='number' value={Number(pojemnosc)} onChange={(e: any) => setPojemnosc(e.target.value)} style={{width: "10%", borderRadius: "150px", borderWidth: "1px", height: "25px", fontSize: "15px"}} />

                    <br/>

                    <h3>Sala</h3>

                    <select 
                    value={rodzaj}
                    
                    onChange={(e: any) => setRodzaj(e.target.value)}

                    style={{width: "30%", height: "55px", borderRadius: "15px", borderWidth: "1px", textAlign: "center", fontSize: "15px"}}>
                        {salaList.map((s: any, i) => <option key={i} value={s.id}>{s.rodzaj_sala}</option>)}
                    </select>

                    <br/>

                    <h3>Data</h3>

                    <input type='datetime-local' min={minDateTimeUTC} value={data} onChange={(e) => setData(e.target.value)}  style={{width: "31%", borderRadius: "15px", borderWidth: "1px", height: "25px", fontSize: "15px"}} />

                </div>

                <div id={css.optionsBtnBox}>

                    <button onClick={handleSubmit}>{optionText}</button>

                    <button onClick={() => closeMenu()}>Anulować</button>

                </div>

                

            </div>
            
        </div>
    );
};

export default AddEditReservationComponent;