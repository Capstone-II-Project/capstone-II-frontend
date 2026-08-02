import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function MyStuff() {
    const [listedMovies, setListedMovies] = useState([]);
    const [errMessageList, setErrMessageList] = useState("");
    const [loadingList, setLoadingList] = useState(false);

    
}