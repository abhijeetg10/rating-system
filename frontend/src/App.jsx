import { useEffect, useState } from "react";

function App() {

    const [page, setPage] = useState("login");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [name, setName] = useState("");
    const [address, setAddress] = useState("");

    const [message, setMessage] = useState("");


    async function login() {

        try {

            const response = await fetch(
                "http://localhost:5000/users/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            if (!response.ok) {
                const msg = await response.text();
                setMessage(msg);
                return;
            }

            const data = await response.json();

            localStorage.setItem("token", data.token);

            const user = JSON.parse(
                atob(data.token.split(".")[1])
            );

            if (user.role === "admin") {
                setPage("admin");
            } else if (user.role === "store_owner") {
                setPage("owner");
            } else {
                setPage("user");
            }

        } catch (error) {
            setMessage("Server not running");
        }
    }


    async function signup() {
        try {
            const response = await fetch(
                "http://localhost:5000/users/signup",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        address,
                        password
                    })
                }
            );

            const data = await response.text();

            if (!response.ok) {
                setMessage(data);
                return;
            }

            setMessage("Signup successful. Please login.");
            setPage("login");
        } catch (error) {
            setMessage("Server not running");
        }
    }


    function logout() {
        localStorage.removeItem("token");
        setPage("login");
    }


    if (page === "login") {

        return (
            <div className="box">

                <h1>Rating System</h1>

                <h2>Login</h2>

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button onClick={login}>
                    Login
                </button>

                <p>{message}</p>

                <button onClick={() => setPage("signup")}>
                    Sign Up
                </button>

            </div>
        );
    }


    if (page === "signup") {

        return (
            <div className="box">

                <h1>Rating System</h1>

                <h2>Sign Up</h2>

                <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button onClick={signup}>
                    Sign Up
                </button>

                <p>{message}</p>

                <button onClick={() => setPage("login")}>
                    Back
                </button>

            </div>
        );
    }


    if (page === "admin") {
        return <AdminPage logout={logout} />;
    }


    if (page === "owner") {
        return <OwnerPage logout={logout} />;
    }


    return <UserPage logout={logout} />;
}


function UserPage({ logout }) {
    const [stores, setStores] = useState([]);
    const [searchTxt, setSearchTxt] = useState("");
    const [rate, setRate] = useState("");
    const [storeId, setStoreId] = useState("");

    useEffect(() => {
        getStores();
    }, []);

    function getStores() {
        fetch("http://localhost:5000/stores?search=" + searchTxt, {
            headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
        })
        .then(res => res.json())
        .then(data => {
            setStores(data);
        })
        .catch(err => console.log(err))
    }

    function doRate() {
        if(rate == "") {
            alert("plz enter rating")
            return
        }
        fetch("http://localhost:5000/ratings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + localStorage.getItem("token")
            },
            body: JSON.stringify({ store_id: storeId, rating: parseInt(rate) })
        })
        .then(res => res.text())
        .then(msg => {
            alert(msg)
            getStores()
        })
    }

    return (
        <div className="page">
            <h1>Rating System User Page</h1>
            <button onClick={logout}>logout</button>
            <br></br><br></br>
            <input type="text" placeholder="search name or address" onChange={(e)=>setSearchTxt(e.target.value)} />
            <button onClick={getStores}>Search</button>

            <br></br>
            <h3>All Stores:</h3>
            {stores.map((s) => (
                <div style={{border: "1px solid black", margin: "10px", padding: "10px"}} key={s.id}>
                    <p>Name: {s.name}</p>
                    <p>Address: {s.address}</p>
                    <p>Rating: {s.rating}</p>
                    <hr></hr>
                    <p>Give Rating:</p>
                    <input type="number" placeholder="1-5" onChange={(e)=>{setRate(e.target.value); setStoreId(s.id)}}/>
                    <button onClick={doRate}>Rate</button>
                </div>
            ))}
        </div>
    )
}


function AdminPage({ logout }) {

    const [section, setSection] = useState("dashboard");

    const [counts, setCounts] = useState({
        users: 0,
        stores: 0,
        ratings: 0
    });

    const [users, setUsers] = useState([]);
    const [stores, setStores] = useState([]);
    const [ratings, setRatings] = useState([]);

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");

    const [newUser, setNewUser] = useState({
        name: "",
        email: "",
        password: "",
        address: "",
        role: "user"
    });

    const [newStore, setNewStore] = useState({
        name: "",
        email: "",
        address: ""
    });

    const token = localStorage.getItem("token");


    useEffect(() => {
        loadCounts();
    }, []);


    async function loadCounts() {

        const response = await fetch(
            "http://localhost:5000/users/admin/count",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        const data = await response.json();
        setCounts(data);
    }


    async function loadUsers() {
        let url =
            "http://localhost:5000/users/admin/users";

        if (search) {
            url += `?name=${search}`;
        }
        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        setUsers(data);
    }


    async function loadStores() {

        let url =
            "http://localhost:5000/stores/admin/stores";

        if (search) {
            url += `?name=${search}`;
        }

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        setStores(data);
    }




    async function loadRatings() {

        const response = await fetch(
            "http://localhost:5000/ratings/admin/ratings",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        setRatings(data);
    }





    async function addUser() {

        const response = await fetch(
            "http://localhost:5000/users/admin/users",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newUser)
            }
        );

        const data = await response.text();

        alert(data);
        if (response.ok) {
            loadCounts();
            setNewUser({
                name: "",
                email: "",
                password: "",
                address: "",
                role: "user"
            });
        }
    }





    async function addStore() {

        const response = await fetch(
            "http://localhost:5000/stores",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newStore)
            }
        );

        const data = await response.text();

        alert(data);

        if (response.ok) {
            loadCounts();

            setNewStore({
                name: "",
                email: "",
                address: ""
            });
        }
    }







    return (
        <div className="page">

            <h1>Admin Dashboard</h1>

            <button onClick={() => setSection("dashboard")}>
                Dashboard
            </button>

            <button onClick={() => {
                setSection("users");
                loadUsers();
            }}>
                Users
            </button>

            <button onClick={() => {
                setSection("stores");
                loadStores();
            }}>
                Stores
            </button>

            <button onClick={() => {
                setSection("ratings");
                loadRatings();
            }}>
                Ratings
            </button>

            <button onClick={logout}>
                Logout
            </button>


            {section === "dashboard" && (

                <div>

                    <h2>Dashboard</h2>

                    <div className="cards">

                        <div>
                            <h3>Total Users</h3>
                            <p>{counts.users}</p>
                        </div>

                        <div>
                            <h3>Total Stores</h3>
                            <p>{counts.stores}</p>
                        </div>

                        <div>
                            <h3>Total Ratings</h3>
                            <p>{counts.ratings}</p>
                        </div>

                    </div>

                </div>
            )}


            {section === "users" && (

                <div>

                    <h2>Users</h2>

                    <input
                        placeholder="Search by name"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                    >
                        <option value="">All</option>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="store_owner">
                            Store Owner
                        </option>
                    </select>

                    <button onClick={loadUsers}>
                        Search
                    </button>

                    {users
                        .filter((user) =>
                            role ? user.role === role : true
                        )
                        .map((user) => (

                            <div className="store" key={user.id}>

                                <h3>{user.name}</h3>

                                <p>{user.email}</p>

                                <p>{user.address}</p>

                                <p>{user.role}</p>

                                {user.role === "store_owner" && (
                                    <p>Rating: {user.rating || "No rating"}</p>
                                )}

                            </div>

                        ))}


                    <h2>Add User</h2>

                    <input
                        placeholder="Name"
                        value={newUser.name}
                        onChange={(e) =>
                            setNewUser({
                                ...newUser,
                                name: e.target.value
                            })
                        }
                    />

                    <input
                        placeholder="Email"
                        value={newUser.email}
                        onChange={(e) =>
                            setNewUser({
                                ...newUser,
                                email: e.target.value
                            })
                        }
                    />

                    <input
                        placeholder="Password"
                        value={newUser.password}
                        onChange={(e) =>
                            setNewUser({
                                ...newUser,
                                password: e.target.value
                            })
                        }
                    />

                    <input
                        placeholder="Address"
                        value={newUser.address}
                        onChange={(e) =>
                            setNewUser({
                                ...newUser,
                                address: e.target.value
                            })
                        }
                    />

                    <select
                        value={newUser.role}
                        onChange={(e) =>
                            setNewUser({
                                ...newUser,
                                role: e.target.value
                            })
                        }
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="store_owner">
                            Store Owner
                        </option>
                    </select>

                    <button onClick={addUser}>
                        Add User
                    </button>

                </div>
            )}


            {section === "stores" && (

                <div>

                    <h2>Stores</h2>

                    <input
                        placeholder="Search store"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <button onClick={loadStores}>
                        Search
                    </button>

                    {stores.map((store) => (

                        <div className="store" key={store.id}>

                            <h3>{store.name}</h3>

                            <p>{store.email}</p>

                            <p>{store.address}</p>

                            <p>
                                Rating: {
                                    store.rating || "No rating"
                                }
                            </p>

                        </div>

                    ))}


                    <h2>Add Store</h2>

                    <input
                        placeholder="Name"
                        value={newStore.name}
                        onChange={(e) =>
                            setNewStore({
                                ...newStore,
                                name: e.target.value
                            })
                        }
                    />

                    <input
                        placeholder="Email"
                        value={newStore.email}
                        onChange={(e) =>
                            setNewStore({
                                ...newStore,
                                email: e.target.value
                            })
                        }
                    />

                    <input
                        placeholder="Address"
                        value={newStore.address}
                        onChange={(e) =>
                            setNewStore({
                                ...newStore,
                                address: e.target.value
                            })
                        }
                    />

                    <button onClick={addStore}>
                        Add Store
                    </button>

                </div>
            )}


            {section === "ratings" && (

                <div>

                    <h2>Ratings</h2>

                    {ratings.map((rating) => (

                        <div className="store" key={rating.id}>

                            <h3>{rating.store_name}</h3>

                            <p>User: {rating.user_name}</p>

                            <p>Email: {rating.email}</p>

                            <p>
                                Rating: {rating.rating}
                            </p>

                        </div>

                    ))}

                </div>
            )}

        </div>
    );
}






function OwnerPage({ logout }) {

    const [data, setData] = useState(null);

    useEffect(() => {
        loadOwner();
    }, []);

    async function loadOwner() {

        const token = localStorage.getItem("token");

        const response = await fetch(
            "http://localhost:5000/stores/owner/dashboard",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        setData(result);
    }

    if (!data) {
        return <div className="page">Loading...</div>;
    }

    return (
        <div className="page">

            <h1>Store Owner Dashboard</h1>

            <button onClick={logout}>
                Logout
            </button>

            {data.store ? (
                <>
                    <h2>{data.store.name}</h2>

                    <h3>
                        Average Rating: {data.average}
                    </h3>

                    <h2>Users who rated the store</h2>

                    {data.users.length === 0 ? (
                        <p>No ratings yet</p>
                    ) : (
                        data.users.map((user, index) => (
                            <div className="store" key={index}>
                                <p>Name: {user.name}</p>
                                <p>Email: {user.email}</p>
                                <p>Rating: {user.rating}</p>
                            </div>
                        ))
                    )}
                </>
            ) : (
                <p>No store assigned to this account.</p>
            )}

        </div>
    );
}


export default App;