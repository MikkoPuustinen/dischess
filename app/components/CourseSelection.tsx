'use client';

import { Course, COURSES } from '@/app/lib/courseData';

interface CourseSelectionProps {
  onSelectCourse: (course: Course) => void;
}

export default function CourseSelection({ onSelectCourse }: CourseSelectionProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 p-4 sm:p-8">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 text-center">dischess</h1>
      <p className="text-gray-300 text-sm sm:text-base mb-8 text-center">
        Disc Golf + Chess
      </p>

      <div className="w-full max-w-md space-y-3">
        <p className="text-white font-bold text-lg sm:text-xl mb-6 text-center">Select a Course</p>
        
        {COURSES.map((course) => (
          <button
            key={course.id}
            onClick={() => onSelectCourse(course)}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold py-4 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <div className="text-lg sm:text-xl mb-1">{course.name}</div>
            <div className="text-xs sm:text-sm text-purple-200">
              {course.holes.length} holes
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
