import React from "react";

export default function StatCard({ title, value, className = "" }) {
    return (
        <div className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}>
            <h3 className="text-sm font-medium text-gray-500">
                {title}
            </h3>

            <p className="mt-2 text-2xl font-bold text-gray-900">
                {value}
            </p>
        </div>
    );
}