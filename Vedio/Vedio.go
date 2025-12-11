package Vedio

import (
	"Project1/Init"
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
)

type Action struct {
	Type   string `json:"type"`
	ID     string `json:"id"`
	Commit string `json:"Commit"`
}
type Comment struct {
	Author       string `json:"author"`
	AuthorAvatar string `json:"author_avatar"`
	Text         string `json:"text"`
}
type VideoInfo struct {
	Status       string    `json:"status"`
	Title        string    `json:"title"`
	Description  string    `json:"description"`
	Author       string    `json:"author"`
	AuthorAvatar string    `json:"author_avatar"`
	Views        string    `json:"views"`
	URL          string    `json:"url"`
	UpdatedAt    string    `json:"updated_at"`
	Comments     []Comment `json:"comments"`
}

func HandleVedio(w http.ResponseWriter, r *http.Request) {
	fmt.Println(r.Method)
	if r.Method == "GET" {
		// 处理用户登录逻辑
		w.Header().Set("Content-Type", "text/html")
		http.ServeFile(w, r, "HTML/Video/index.html")
	}
	cookie, err := r.Cookie("session_id")
	if err != nil {
		http.Redirect(w, r, "/Login", http.StatusFound)
		return
	}
	user_id, err := Init.GETUSER(cookie.Value)
	if r.Method == "POST" {
		body, _ := ioutil.ReadAll(r.Body)
		fmt.Println(string(body))
		defer r.Body.Close()
		jsonData := HandleMessage(body, user_id)
		fmt.Println(jsonData)
		json.NewEncoder(w).Encode(jsonData)
	}
}
func HandleMessage(jsonData []byte, user_id int) interface{} {
	var action Action
	err := json.Unmarshal(jsonData, &action)
	if err != nil {
		return map[string]interface{}{"status": "faile", "msg": "json解析失败"}
	}
	if action.Type == "Get" {
		req := VideoInfo{}
		Prepare, _ := Init.DB.Prepare("SELECT  title,description, author_id, views, video_url, cover_url, upload_time FROM vedios WHERE id = ?")
		Prepare.QueryRow(action.ID).Scan(&req.Title, &req.Description, &req.Author, &req.Views, &req.URL, &req.AuthorAvatar, &req.UpdatedAt)
		Comments, _ := Init.DB.Prepare("SELECT user_id, comment FROM comments WHERE vedio_id =?")
		row, _ := Init.DB.Prepare("SELECT pet_name, avatar FROM users WHERE id =?")
		row.QueryRow(req.Author).Scan(&req.Author, &req.AuthorAvatar)
		rows, _ := Comments.Query(action.ID)
		for rows.Next() {
			var comment Comment
			var usercomment_id int
			rows.Scan(&usercomment_id, &comment.Text)
			row, _ := Init.DB.Prepare("SELECT pet_name, avatar FROM users WHERE id =?")
			row.QueryRow(usercomment_id).Scan(&comment.Author, &comment.AuthorAvatar)
			req.Comments = append(req.Comments, comment)
		}
		req.Status = "success"
		Init.DB.Exec("UPDATE vedios SET views = views + 1 WHERE id =?", action.ID)
		return req
	} else {
		Init.DB.Exec("INSERT INTO comments(vedio_id, user_id, comment) VALUES(?,?,?)", action.ID, user_id, action.Commit)
		return map[string]interface{}{"status": "success", "msg": "评论成功"}
	}
}
