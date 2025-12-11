package Login

import (
	"Project1/Init"
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
)

type RegisterRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
	Type     string `json:"type"`
}

func Register(w http.ResponseWriter, r *http.Request) {
	fmt.Println("Register")

	if r.Method == "GET" {
		fmt.Println("GET")
		w.Header().Set("Content-Type", "text/html")
		http.ServeFile(w, r, "HTML/Login/Register.html")
		return // After serving HTML, return early to prevent further processing
	}

	if r.Method == "POST" {
		w.Header().Set("Content-Type", "application/json")
		body := r.Body
		defer body.Close()

		jsonBytes, err := ioutil.ReadAll(body)
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		var req RegisterRequest
		err = json.Unmarshal(jsonBytes, &req)
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}

		if req.Type == "Register" {
			b, err := SQLOnRegister(req.Username, req.Password)
			if b && err == nil {
				response := map[string]interface{}{
					"status": "success",
				}
				json.NewEncoder(w).Encode(response)
				http.Redirect(w, r, "/Login", http.StatusFound)
			} else {
				response := map[string]interface{}{
					"status": "failure",
					"error":  "出现错误，请稍后再试",
				}
				json.NewEncoder(w).Encode(response)
			}
		} else {
			response := map[string]interface{}{
				"status": "failure",
				"error":  "请求类型错误",
			}
			json.NewEncoder(w).Encode(response)
		}
	}
}
func SQLOnRegister(username string, password string) (bool, error) {
	// 开始事务
	tx, err := Init.DB.Begin()
	if err != nil {
		fmt.Println("Failed to begin transaction:", err)
		return false, err
	}
	defer tx.Rollback() // 如果发生错误，确保回滚事务

	// 准备 SQL 查询语句
	preparedQuery := "INSERT INTO users (username, password, pet_name, content) VALUES (?, ?, ?, ?)"
	result, err := tx.Exec(preparedQuery, username, password, "昵称", "这个人很懒，什么都没有留下。")
	if err != nil {
		fmt.Println("Error inserting user:", err)
		return false, err
	}

	// 获取新插入用户的 ID
	id, err := result.LastInsertId()
	if err != nil {
		fmt.Println("Error getting last insert ID:", err)
		return false, err
	}

	// 更新用户的头像路径
	_, err = tx.Exec("UPDATE users SET avatar=? WHERE id=?", fmt.Sprintf("../avatar/%d.jpg", id), id)
	if err != nil {
		fmt.Println("Error updating avatar:", err)
		return false, err
	}

	// 提交事务
	if err := tx.Commit(); err != nil {
		fmt.Println("Error committing transaction:", err)
		return false, err
	}

	// 如果没有出错，则返回成功
	return true, nil
}
