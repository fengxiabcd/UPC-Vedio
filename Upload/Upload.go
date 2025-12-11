package Upload

import (
	"Project1/Init"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

type VideoInfo struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}

func HandleUpload(w http.ResponseWriter, r *http.Request) {
	if r.Method == "GET" {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		http.ServeFile(w, r, "HTML/Video/upload.html")
	} else if r.Method == "POST" {
		fmt.Println("HandleUpload")
		req := Hand(r)
		fmt.Println(req)
		json.NewEncoder(w).Encode(req)
	}
}
func Hand(r *http.Request) interface{} {
	jsonData := r.FormValue("json")
	fmt.Println(jsonData)
	VideoInfo := VideoInfo{}
	session_id, err := r.Cookie("session_id")
	user_id, err := Init.GETUSER(session_id.Value)
	json.Unmarshal([]byte(jsonData), &VideoInfo)
	tx, err := Init.DB.Begin()

	stmt, err := Init.DB.Prepare("INSERT INTO vedios (title,author_id, description,views, upload_time) VALUES (?,?, ?,?,NOW())")
	if err != nil {
		fmt.Println(err)
		tx.Rollback()
		return map[string]interface{}{"status": "failure", "error": "数据库插入失败"}
	}
	defer stmt.Close()
	result, err := stmt.Exec(VideoInfo.Title, user_id, VideoInfo.Description, 0)
	if err != nil {
		return map[string]interface{}{"status": "failure", "error": "数据库插入失败"}
	}
	vedio_id, err := result.LastInsertId()
	result, err = Init.DB.Exec("UPDATE vedios SET video_url =?, cover_url =? WHERE id =?", fmt.Sprintf("/vedio/%d.mp4", vedio_id), fmt.Sprintf("/cover/%d.jpg", vedio_id), vedio_id)
	if err != nil {
		fmt.Println(err)
		tx.Rollback()
		return map[string]interface{}{"status": "failure", "error": "数据库插入失败"}
	}
	cover, _, err := r.FormFile("cover")
	cover_path := fmt.Sprintf("../cover/%d.jpg", vedio_id)
	vedio, _, err := r.FormFile("video")
	vedio_path := fmt.Sprintf("../vedio/%d.mp4", vedio_id)
	_, err = os.Stat("../cover/")
	if err != nil {
		os.MkdirAll("../cover/", 0777)
	}
	_, err = os.Stat("../vedio/")
	if err != nil {
		os.MkdirAll("../vedio/", 0777)
	}
	f, err := os.Create(cover_path)
	if err != nil {
		tx.Rollback()
		fmt.Println(err)
		return map[string]interface{}{"status": "failure", "error": "文件保存失败"}
	}
	defer f.Close()
	_, err = io.Copy(f, cover)
	if err != nil {
		tx.Rollback()
		fmt.Println(err)
		return map[string]interface{}{"status": "failure", "error": "文件保存失败"}
	}
	f, err = os.Create(vedio_path)
	if err != nil {
		tx.Rollback()
		fmt.Println(err)
		return map[string]interface{}{"status": "failure", "error": "文件保存失败"}
	}
	defer f.Close()
	_, err = io.Copy(f, vedio)
	if err != nil {
		tx.Rollback()
		fmt.Println(err)
		return map[string]interface{}{"status": "failure", "error": "文件保存失败"}
	}
	err = tx.Commit()
	if err != nil {
		return map[string]interface{}{"status": "failure", "error": "数据库插入失败"}
	}
	return map[string]interface{}{"status": "success", "vedio_id": vedio_id}
}
