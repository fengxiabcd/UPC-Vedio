package Main

import (
	"Project1/Init"
	"database/sql"
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
)

type Main struct {
	Type    string `json:"type"`
	Sort    string `json:"sort_method"`
	Message string `json:"search_message"`
	Page    int    `json:"page"`
}
type Res struct {
	UserAvatar string  `json:"user_avatar"`
	VideoList  []Video `json:"vedio_list"`
}

type Video struct {
	VideoURL   string `json:"vedio_url"`
	VideoTitle string `json:"vedio_title"`
	VideoCover string `json:"vedio_cover"`
}

func Handle(w http.ResponseWriter, r *http.Request) {
	if r.Method == "GET" {
		w.Header().Set("Content-Type", "text/html")
		http.ServeFile(w, r, "HTML/Main/index.html")
	}
	if r.Method == "POST" {
		w.Header().Set("Content-Type", "application/json")
		fmt.Println("POST")
		requestBody := Hand(r)
		fmt.Println(requestBody)
		json.NewEncoder(w).Encode(requestBody)
	}
}
func Hand(r *http.Request) interface{} {
	body, _ := ioutil.ReadAll(r.Body)
	fmt.Println(string(body))
	var main Main
	session_id, err := r.Cookie("session_id")
	if err != nil {
		fmt.Println(err)
		return map[string]interface{}{"status": "failure", "error": "未登录"}
	}
	user_id, err := Init.GETUSER(session_id.Value)
	if err != nil {
		fmt.Println(err)
		return map[string]interface{}{"status": "failure", "error": "未登录"}
	}
	err = json.Unmarshal(body, &main)
	if err != nil {
		return err
	}
	if main.Type == "初始化" {
		rows, err := Init.DB.Query("select id,title,cover_url from vedios ORDER BY RAND() LIMIT 12")
		if err != nil {
			return err
		}
		defer rows.Close()
		var Req = Res{VideoList: make([]Video, 0), UserAvatar: fmt.Sprintf("/avatar/%d.jpg", user_id)}
		for rows.Next() {
			var video Video
			var id int
			rows.Scan(&id, &video.VideoTitle, &video.VideoCover)
			video.VideoURL = fmt.Sprintf("/Vedio/%d", id)
			Req.VideoList = append(Req.VideoList, video)
		}
		return Req
	} else if main.Type == "搜索" {
		var rows *sql.Rows
		if main.Sort == "time" {
			rows, err = Init.DB.Query("select id,title,cover_url from vedios WHERE title LIKE ? ORDER BY upload_time DESC LIMIT 12 OFFSET?", "%"+main.Message+"%", main.Page*12-12)
		} else if main.Sort == "memory" {
			rows, err = Init.DB.Query("select id,title,cover_url from vedios WHERE title LIKE ?   ORDER BY views DESC LIMIT 12 OFFSET?", "%"+main.Message+"%", main.Page*12-12)
		}
		if err != nil {
			fmt.Println(err)
			return err
		}
		defer rows.Close()
		var Req = Res{VideoList: make([]Video, 0), UserAvatar: fmt.Sprintf("/avatar/%d.jpg", user_id)}
		for rows.Next() {
			var video Video
			rows.Scan(&video.VideoURL, &video.VideoTitle, &video.VideoCover)
			Req.VideoList = append(Req.VideoList, video)
		}
		return Req
	}
	return nil
}
