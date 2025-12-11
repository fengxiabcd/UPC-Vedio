package User

import (
	"Project1/Init"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

type Vedio struct {
	ID     int    `json:"id"`
	Title  string `json:"title"`
	Url    string `json:"url"`
	Avatar string `json:"avatar"`
}

// User 表示用户表结构的结构体
type User struct {
	ID       int     `json:"id"`
	Username string  `json:"username"`
	Password string  `json:"password"`
	Content  string  `json:"content,omitempty"`
	Avatar   string  `json:"avatar,omitempty"`
	PetName  string  `json:"pet_name,omitempty"`
	Vedios   []Vedio `json:"vedios,omitempty"`
}

type UserPost struct {
	Type       string `json:"type"`
	UpdateType string `json:"update_type"`
	Data       string `json:"content"`
	Vedio_id   int    `json:"id"`
}
type j struct {
	Vedio_id int `json:"video_id"`
}

func HandleUser(w http.ResponseWriter, r *http.Request) {
	fmt.Println(r.Method)
	if r.Method == "POST" {
		// 处理用户注册逻辑
		fmt.Println("HandleUser")
		cookies, err := r.Cookie("session_id")
		if err != nil {
			http.Redirect(w, r, "/Login", http.StatusFound)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		requestBody := Handle(cookies.Value, r)
		//fmt.Println(requestBody)
		json.NewEncoder(w).Encode(requestBody)
	}
	if r.Method == "GET" {
		// 处理用户登录逻辑
		w.Header().Set("Content-Type", "text/html")
		http.ServeFile(w, r, "HTML/User/index.html")
	}
}
func Handle(session_id string, r *http.Request) interface{} {
	user_id, err := Init.GETUSER(session_id)
	if err != nil {
		fmt.Println(err)
		return nil
	}
	sub := UserPost{}
	body := r.FormValue("json")
	err = json.Unmarshal([]byte(body), &sub)
	fmt.Println(sub)
	fmt.Println(string(body))
	if sub.Type == "GET" {
		// 查询数据库中的用户数据
		stmt, err := Init.DB.Prepare("SELECT * FROM users WHERE id=?")
		if err != nil {
			fmt.Println("Error preparing query:", err)
			return nil
		}
		defer stmt.Close()

		row := stmt.QueryRow(user_id)

		// 创建 User 结构体来存储查询结果
		user := User{}
		err = row.Scan(&user.ID, &user.Username, &user.Password, &user.Content, &user.Avatar, &user.PetName)
		user.Vedios = GetUserVedio(user_id)
		if err != nil {
			if err == sql.ErrNoRows {
				fmt.Println("No user found with this ID")
			} else {
				fmt.Println("Error scanning row:", err)
			}
			return nil
		}

		// 返回查询到的用户信息
		return user
	} else if sub.Type == "UPDATE" {
		if sub.UpdateType == "avatar" {
			file, _, err := r.FormFile("avatar")

			_, err = os.Stat("../avatar/")
			if err != nil {
				os.MkdirAll("../avatar/", 0777)
			}
			avatar, err := os.Create(fmt.Sprintf("../avatar/%d.jpg", user_id))
			if err != nil {
				fmt.Println(err)
				return map[string]interface{}{
					"status": "failure",
					"error":  "出现错误，请稍后再试",
				}
			}
			defer file.Close()
			defer avatar.Close()
			_, err = io.Copy(avatar, file)
			if err != nil {
				return map[string]interface{}{
					"status": "failure",
					"error":  "出现错误，请稍后再试",
				}
			}
			return map[string]interface{}{"status": "success"}
		} else {
			stmt, err := Init.DB.Prepare(fmt.Sprintf("UPDATE users SET %s=? WHERE id=?", sub.UpdateType))
			if err != nil {
				fmt.Println("Error preparing statement:", err)
				return map[string]interface{}{"status": "failure", "error": "数据库准备语句失败"}
			}
			defer stmt.Close()
			_, err = stmt.Exec(sub.Data, user_id)
			if err != nil {
				fmt.Println("Error executing update:", err)
				return map[string]interface{}{"status": "failure", "error": "数据库更新失败"}
			}
			return map[string]interface{}{"status": "success"}
		}
	} else if sub.Type == "DELETE" {

		os.Remove(fmt.Sprintf("../cover/%d.jpg", sub.Vedio_id))
		os.Remove(fmt.Sprintf("../video/%d.mp4", sub.Vedio_id))
		Init.DB.Exec("DELETE FROM vedios WHERE id=?", sub.Vedio_id)
		Init.DB.Exec("DELETE FROM comments WHERE id=?", sub.Vedio_id)
		return map[string]interface{}{"success": true}
	}
	return nil
}
func GetUserVedio(user_id int) []Vedio {
	stmt, err := Init.DB.Prepare("SELECT id, title, video_url, cover_url FROM vedios WHERE author_id=?")
	if err != nil {
		fmt.Println("Error preparing statement:", err)
		return nil
	}
	defer stmt.Close()
	rows, err := stmt.Query(user_id)
	if err != nil {
		fmt.Println("Error executing query:", err)
		return nil
	}
	defer rows.Close()
	var vedios []Vedio
	for rows.Next() {
		var vedio Vedio
		err := rows.Scan(&vedio.ID, &vedio.Title, &vedio.Url, &vedio.Avatar)
		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil
		}
		vedios = append(vedios, vedio)
	}
	return vedios
}
