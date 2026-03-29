import React, { createContext, useContext, useState, useEffect } from 'react';

const LectureContext = createContext();

export const useLecture = () => useContext(LectureContext);

export const LectureProvider = ({ children }) => {
    const [currentLecture, setCurrentLecture] = useState(() => {
        const saved = localStorage.getItem('currentLecture');
        return saved ? JSON.parse(saved) : null;
    });

    useEffect(() => {
        if (currentLecture) {
            localStorage.setItem('currentLecture', JSON.stringify(currentLecture));
        } else {
            localStorage.removeItem('currentLecture');
        }
    }, [currentLecture]);

    return (
        <LectureContext.Provider value={{ currentLecture, setCurrentLecture }}>
            {children}
        </LectureContext.Provider>
    );
};
