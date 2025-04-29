
import React from 'react';
import Navbar from "../ui/NavBar";


export default function Students() {
  return (
    <>
        <Navbar />
        <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Welcome to the Student Page!</h1>
        <p>This page will eventually display a list of all students and their information.</p>
        </div>
    </>
  );
}

