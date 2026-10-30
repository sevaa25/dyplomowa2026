"use client"

import { TestDto } from "@/lib/validations/test"
import { useFieldArray, useFormContext } from "react-hook-form"


export default function TestQuestionList(){
    const {register, control, getValues,setValue,formState: {errors}} = useFormContext<TestDto>();
    const {fields: questionsList, append: appendQuestion, remove: removeQuestion} = useFieldArray({name: "questions"});


    return (
        <div>
            <div>
                {questionsList.map((question, index) => {

                    return (
                        <div key={question.id} >
                            
                        </div>
                    )
                })}
            </div>
        </div>
    )
}