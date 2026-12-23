"""The 8 answers the app accepts, and their allowed values.

FastAPI checks every request against this class. Missing, extra or wrong
answers are rejected before they reach a model.
"""
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

YesNo = Annotated[int, Field(ge=0, le=1)]


class Answers(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Age: Annotated[int, Field(ge=1, le=13, description="Age group: 1 is 18-24, 13 is 80 or older")]
    Sex: Annotated[int, Field(ge=0, le=1, description="0 woman, 1 man")]
    BMI: Annotated[float, Field(ge=12, le=98)]
    HighBP: YesNo
    HighChol: YesNo
    GenHlth: Annotated[int, Field(ge=1, le=5, description="1 excellent, 5 poor")]
    PhysActivity: YesNo
    DiffWalk: YesNo
