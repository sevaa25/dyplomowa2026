"use client"

import { CategoryDto, TestDto } from "@/lib/validations/test"
import {useForm} from "react-hook-form"

interface TestWizardProps {
  initialCategory: CategoryDto;
}

export default function TestWizard({initialCategory}: TestWizardProps){
    const form = useForm<TestDto>()

    return(
        <div>
            <p>sdsdsdsd</p>
        </div>
    )
}