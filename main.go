package main

import (
	"Project1/Init"
	"Project1/Login"
	"Project1/Main"
	"Project1/Upload"
	"Project1/User"
	"Project1/Vedio"
	"fmt"
	"net/http"
)

func Handle(w http.ResponseWriter, r *http.Request) {
	//http.Redirect(w, r, "/Login", http.StatusSeeOther)
	w.Header().Set("Content-Type", "text/html")
	//fmt.Println("Handle")
	w.Header().Set("Status", http.StatusText(http.StatusOK))
	cookie, err := r.Cookie("session_id")
	if err != nil || cookie == nil || cookie.Value == "" {
		fmt.Println("Cookie is not set")
		http.Redirect(w, r, "/Login", http.StatusSeeOther)
		return
	}
	id, err := Init.GETUSER(cookie.Value)
	if err != nil || id == 0 {
		http.Redirect(w, r, "/Login", http.StatusSeeOther)
		return
	}
	http.Redirect(w, r, "/Main", http.StatusSeeOther)
}
func main() {
	http.HandleFunc("/Vedio/", Vedio.HandleVedio)
	http.HandleFunc("/Login", Login.HandleLogin)
	http.HandleFunc("/Register", Login.Register)
	http.HandleFunc("/Main", Main.Handle)
	http.HandleFunc("/", Handle)
	http.HandleFunc("/Upload", Upload.HandleUpload)
	http.HandleFunc("/User", User.HandleUser)
	http.Handle("/HTML/", http.StripPrefix("/HTML/", http.FileServer(http.Dir("HTML"))))
	http.Handle("/avatar/", http.StripPrefix("/avatar/", http.FileServer(http.Dir("../avatar"))))
	http.Handle("/vedio/", http.StripPrefix("/vedio/", http.FileServer(http.Dir("../vedio"))))
	http.Handle("/cover/", http.StripPrefix("/cover/", http.FileServer(http.Dir("../cover"))))
	err := http.ListenAndServe(":8080", nil)
	if err != nil {
		fmt.Println(err)
	}
}
