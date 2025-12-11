{
    "id":int,
    "title":string,
    "author_id":int,
    "views":int,
    "video_url":string,
    "cover_url":string,
    "upload_time":string,
}
视频表结构：
CREATE TABLE videos (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author_id INT NOT NULL,
    views INT NOT NULL,
    video_url VARCHAR(255),
    cover_url VARCHAR(255),
    upload_time VARCHAR(255)
);
