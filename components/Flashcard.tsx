import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface FlashcardProps {
    note: {
        id?: string;
        word: string;
        reading: string;
        meaning: string;
    };
    onRate: (rating: 'again' | 'hard' | 'good' | 'easy') => void;
}

export default function Flashcard({ note, onRate }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    // 한자의 유니코드 값을 추출해서 KanjiVG 획순 SVG 이미지 URL 생성
    const unicodeHex = note.word.charCodeAt(0).toString(16).padStart(5, '0');
    const svgUrl = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${unicodeHex}.svg`;

    return (
        <Card
            className="w-full max-w-md mx-auto cursor-pointer hover:shadow-lg transition-shadow duration-200"
            onClick={() => !isFlipped && setIsFlipped(true)}
        >
            <CardContent className="flex flex-col items-center justify-center p-8 min-h-[400px]">

                {/* 앞면: 한자와 획순 가이드 */}
                <div className="text-7xl font-bold mb-6 text-gray-800">{note.word}</div>
                {!isFlipped && (
                    <div className="flex flex-col items-center animate-in fade-in duration-500">
                        <img src={svgUrl} alt="한자 획순" className="w-32 h-32 opacity-40 mb-4" />
                        <p className="text-sm text-gray-400">카드를 클릭하거나 스페이스바를 누르세요</p>
                    </div>
                )}

                {/* 뒷면: 뜻, 발음, 평가 버튼 */}
                {isFlipped && (
                    <div className="text-center w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="text-3xl text-gray-600 mb-3">{note.reading}</div>
                        <div className="text-2xl font-semibold mb-8 text-blue-600">{note.meaning}</div>

                        {/* FSRS 알고리즘용 4단계 버튼 */}
                        <div className="grid grid-cols-4 gap-2 w-full mt-8">
                            <Button
                                variant="destructive"
                                onClick={(e) => { e.stopPropagation(); onRate('again'); }}
                            >
                                다시
                            </Button>
                            <Button
                                variant="outline"
                                className="border-orange-400 text-orange-500 hover:bg-orange-50"
                                onClick={(e) => { e.stopPropagation(); onRate('hard'); }}
                            >
                                어려움
                            </Button>
                            <Button
                                variant="secondary"
                                className="bg-green-100 text-green-700 hover:bg-green-200"
                                onClick={(e) => { e.stopPropagation(); onRate('good'); }}
                            >
                                알맞음
                            </Button>
                            <Button
                                variant="default"
                                className="bg-blue-500 hover:bg-blue-600"
                                onClick={(e) => { e.stopPropagation(); onRate('easy'); }}
                            >
                                쉬움
                            </Button>
                        </div>
                    </div>
                )}

            </CardContent>
        </Card>
    );
}