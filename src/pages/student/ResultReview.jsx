import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { ChevronLeft, CheckCircle, XCircle, Info, ArrowLeft } from 'lucide-react';

const ResultReview = () => {
    const { id } = useParams();
    const [attempt, setAttempt] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const res = await api.get(`/student/result/${id}`);
                setAttempt(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                alert('Error loading result');
                setLoading(false);
            }
        };
        fetchResult();
    }, [id]);

    if (loading) return <div className="p-8 text-center text-gray">Loading Result...</div>;
    if (!attempt) return <div className="p-8 text-center text-gray">Result not found.</div>;

    const { Test: test, answers_json, QuestionTimes: qTimes } = attempt;
    const userAnswers = JSON.parse(answers_json || '{}');
    const questions = test.Questions || [];

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}m ${s}s`;
    };

    const avgTime = qTimes?.length > 0
        ? (qTimes.reduce((acc, curr) => acc + curr.time_spent, 0) / questions.length).toFixed(1)
        : 0;

    return (
        <div className="container animate-fade-in pb-12">
            <Link to="/dashboard" className="flex items-center gap-2 text-gray mb-4 hover:text-white">
                <ArrowLeft size={18} /> Back to Dashboard
            </Link>

            <div className="glass-panel p-8 mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold mb-2">{test.title} - Review</h1>
                    <p className="text-gray text-sm">Completed on {new Date(attempt.completed_at).toLocaleString()}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-6 text-center">
                    <div>
                        <div className="text-2xl font-bold text-primary">{attempt.score}</div>
                        <div className="text-xs text-gray uppercase tracking-wider p-4">Score</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-success">{attempt.correct_answers}</div>
                        <div className="text-xs text-gray uppercase tracking-wider p-4">Correct</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-danger">{attempt.wrong_answers}</div>
                        <div className="text-xs text-gray uppercase tracking-wider p-4">Wrong</div>
                    </div>
                    <div className="border-l border-white/10 pl-6">
                        <div className="text-2xl font-bold text-blue-400">{avgTime}s</div>
                        <div className="text-xs text-gray uppercase tracking-wider p-4">Avg/Question</div>
                    </div>
                </div>
            </div>

            {/* Time Analytics Insight */}
            <div className="grid md-grid-cols-3 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                    <h4 className="text-green-500 font-bold text-sm mb-1">Strong Areas</h4>
                    <p className="text-xs text-gray-300">Questions answered correctly in under 30 seconds.</p>
                </div>
                <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                    <h4 className="text-yellow-500 font-bold text-sm mb-1">Speed Improvement</h4>
                    <p className="text-xs text-gray-300">Questions answered correctly but took over 60 seconds.</p>
                </div>
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                    <h4 className="text-red-500 font-bold text-sm mb-1">Revision Map</h4>
                    <p className="text-xs text-gray-300">Questions with high time spent and wrong answers.</p>
                </div>
            </div>

            <div className="flex flex-col gap-8">
                {questions.map((q, idx) => {
                    const userAns = userAnswers[q.id];
                    const isCorrect = userAns === q.correct_option;
                    const isUnattempted = !userAns;
                    const timeSpent = qTimes?.find(t => t.question_id === q.id)?.time_spent || 0;

                    let highlight = null;
                    if (!isUnattempted) {
                        if (timeSpent > 60 && !isCorrect) highlight = { label: 'Revision Needed: High Time + Incorrect', class: 'bg-red-500/20 text-red-100 border-red-500/40' };
                        else if (timeSpent > 60 && isCorrect) highlight = { label: 'Speed Improvement: High Time + Correct', class: 'bg-yellow-500/20 text-yellow-100 border-yellow-500/40' };
                        else if (timeSpent < 30 && isCorrect) highlight = { label: 'Strong Area: Quick + Correct', class: 'bg-green-500/20 text-green-100 border-green-500/40' };
                    }

                    return (
                        <div key={q.id} className="glass-panel p-6 relative overflow-hidden">
                            {highlight && (
                                <div className={`absolute top-0 left-0 right-0 p-1 px-4 text-[10px] font-bold uppercase tracking-widest border-b ${highlight.class}`}>
                                    {highlight.label}
                                </div>
                            )}

                            <div className={`flex justify-between items-start mb-6 ${highlight ? 'mt-6' : ''}`}>
                                <h3 className="text-xl font-medium">
                                    <span className="text-primary font-bold mr-2">Q{idx + 1}.</span>
                                    {q.text}
                                </h3>
                                <div className="flex flex-col items-end gap-2">
                                    <div className="flex items-center gap-2">
                                        {isUnattempted ? (
                                            <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded text-sm border border-gray-500/20">Unattempted</span>
                                        ) : isCorrect ? (
                                            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded text-sm border border-green-500/30 flex items-center gap-1">
                                                <CheckCircle size={14} /> Correct
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded text-sm border border-red-500/30 flex items-center gap-1">
                                                <XCircle size={14} /> Incorrect
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-gray font-mono bg-white/5 px-2 py-1 rounded">
                                        Time Spent: {formatTime(timeSpent)}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-2 gap-4 mb-6">
                                {['A', 'B', 'C', 'D'].map(opt => {
                                    const optText = q[`option_${opt.toLowerCase()}`];
                                    let statusClass = '';
                                    if (opt === q.correct_option) statusClass = 'correct';
                                    else if (opt === userAns && !isCorrect) statusClass = 'wrong';

                                    return (
                                        <div key={opt} className={`option-card ${statusClass} cursor-default`}>
                                            <div className={`option-circle ${statusClass}`}>
                                                {statusClass === 'correct' ? <CheckCircle size={18} /> :
                                                    statusClass === 'wrong' ? <XCircle size={18} /> : opt}
                                            </div>
                                            <span>{optText}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-4">
                                <div className="mt-1 text-primary">
                                    <Info size={20} />
                                </div>
                                <div>
                                    <p className="font-bold text-primary mb-1 text-sm uppercase tracking-wide">Explanation</p>
                                    <p className="text-white font-medium mb-1">
                                        Correct Answer: <span className="text-success text-md">Option {q.correct_option}: {q[`option_${q.correct_option?.toLowerCase()}`]}</span>
                                    </p>
                                    {q.explanation ? (
                                        <div className="mt-2 pt-2 border-t border-white/5 text-gray-200 text-sm leading-relaxed">
                                            {q.explanation}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-sm italic mt-1">No additional explanation provided for this question.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ResultReview;
