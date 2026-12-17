import { useState } from "react";
import { useFetch } from "../hooks/useFetch"; 
import { useDebounce } from "../hooks/useDebounce";
import ComplaintList from "./ComplaintList";
function ComplaintsPage() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 10;
    const debouncedSearch = useDebounce(search, 500);
    const url = `/complaints/search?q=${encodeURIComponent(debouncedSearch)}&page=${page}&size=${PAGE_SIZE}`;
    const { data, loading, error } = useFetch (url);
    return (
        <div>
            <input
                type="search"
                placeholder="Search complaints..."
                value={ search }
                onChange={e => {setSearch(e.target.value); setPage(1);}}
            />
            { loading && <p>Loading complaints...</p> }
            { error && <p className="error">Could not load complaints: { error }</p> }
            { !loading && !error && data && (
                <>
                    <p>{data.total} found</p>
                    <ComplaintList complaints={data.results}/>
                    <div className="pagination">
                        <button onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</button>
                        <span>Page {page} of {Math.max(Math.ceil(data.total / PAGE_SIZE), 1)}</span>
                        <button onClick={() => setPage(page + 1)} disabled={page * PAGE_SIZE >= data.total}>Next</button> 
                    </div>
                </>
            )}
        </div>
    );
}
export default ComplaintsPage;