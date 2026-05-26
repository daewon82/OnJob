# DB Schema

## users

-   id
-   email
-   nickname
-   type
-   created_at

## survey_answers

-   id
-   user_id
-   question
-   answer

## careers

-   id
-   title
-   category
-   description

## recommendations

-   id
-   user_id
-   career_id
-   score

## actions

-   id
-   user_id
-   title
-   period
-   status

## feedback

-   id
-   action_id
-   interest_score
-   difficulty_score
-   memo
