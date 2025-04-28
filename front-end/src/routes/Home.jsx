import Navbar from "../ui/NavBar";

export default function Home() {
    
    const courseOfferings = [];

    return (
        <>
            <Navbar/>
            <div>
                {
                    courseOfferings.length > 0 ?
                    <h1>Courses go here!</h1> :
                    <h1>Upload screen for first user go here!</h1>
                }
            </div>
        </>
    )
}