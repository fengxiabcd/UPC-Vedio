package Login

import (
	"Project1/Init"
	"encoding/json"
	"fmt"
	"github.com/google/uuid"
	"io/ioutil"
	"net/http"
)

type LoginRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
	Type     string `json:"type"`
}

func HandleLogin(w http.ResponseWriter, r *http.Request) {
	// Code to handle login request
	fmt.Println("Handle Login Request")
	if r.Method == "GET" {
		w.Header().Set("Content-Type", "text/html")
		http.ServeFile(w, r, "HTML/Login/Login.html")
	}
	if r.Method == "POST" {
		fmt.Println("HandleLogin")
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Status", http.StatusText(http.StatusOK))
		body, _ := ioutil.ReadAll(r.Body)
		fmt.Println(string(body))
		sub := LoginRequest{}
		err := json.Unmarshal(body, &sub)
		if err != nil {
			w.WriteHeader(http.StatusBadRequest)
		}
		id, ok := CheckLogin(sub)
		fmt.Println(id)
		if ok {
			response := map[string]interface{}{
				"status":   "success",
				"username": sub.Username,
			}
			sessionID := uuid.New().String()
			cookie := http.Cookie{
				Name:     "session_id",
				Value:    sessionID,
				Path:     "/",
				MaxAge:   10 * 365 * 24 * 3600,
				Secure:   false,
				HttpOnly: true,
				SameSite: http.SameSiteLaxMode,
			}
			SQLsession(sessionID, id)
			http.SetCookie(w, &cookie)
			json.NewEncoder(w).Encode(response)
		} else {
			response := map[string]interface{}{
				"status": "fail",
				"error":  "Invalid username or password",
			}
			json.NewEncoder(w).Encode(response)
		}
	}
}
func CheckLogin(sub LoginRequest) (int, bool) {

	preparedQuery := "SELECT id FROM users WHERE username = ? AND password = ?"
	rows, err := Init.DB.Query(preparedQuery, sub.Username, sub.Password)
	if err != nil {
		panic(err.Error())
	}
	defer rows.Close()
	if rows.Next() {

		var id int
		err = rows.Scan(&id)
		return id, true
	} else {
		return 0, false
	}
}
func SQLsession(sessionID string, id int) bool {

	preparedQuery := "INSERT INTO session_id (sessionid, id) VALUES (?, ?)"
	_, err := Init.DB.Exec(preparedQuery, sessionID, id)
	if err != nil {
		panic(err)
	}
	return true

}
